import AVFoundation
import Speech

/// The microphone and speech recognition, for the hands-free language lessons and saying what you ate.
/// Safari opens and shuts the microphone for every answer, which is slow and on iOS 27 can leave it deaf (WebKit bug 321436).
/// Here the microphone stays open for the whole lesson and only the recogniser changes over, so there's no gap to lose words in.
final class Voice {
    static let shared = Voice()
    typealias Send = (String) -> Void
    private let engine = AVAudioEngine()
    private var recognisers: [String: SFSpeechRecognizer] = [:]
    private var request: SFSpeechAudioBufferRecognitionRequest?, task: SFSpeechRecognitionTask?
    private var id = 0, send: Send?, single = true, alternatives = 1, said = false, ending = false, latest: [[String]] = []
    private var quiet: Timer?, idle: Timer?, tapped = false
    private let lock = NSLock()

    private init() {
        let n = NotificationCenter.default
        n.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] x in
            if (x.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt) == AVAudioSession.InterruptionType.began.rawValue { self?.fail("aborted"); self?.shutMic() } }
        // headphones in or out, or the phone's audio restarted: the old microphone feed is no good, so take a new one next time
        n.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: .main) { [weak self] _ in self?.reopen() }
        n.addObserver(forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: .main) { [weak self] _ in self?.fail("aborted"); self?.shutMic() }
    }

    func start(id: Int, lang: String, alternatives: Int, single: Bool, send: @escaping Send) {
        finish(error: "aborted")                       // one listen at a time
        self.id = id; self.send = send; self.single = single; self.alternatives = max(1, alternatives)
        said = false; ending = false; latest = []
        permission { [weak self] ok in
            guard let self, self.id == id, self.send != nil else { return }
            guard ok else { return self.fail("not-allowed") }
            self.begin(lang)
        }
    }

    /// stop: they've finished, so send back what's there. drop: throw it away.
    func stop(id: Int, drop: Bool) {
        guard id == self.id, send != nil else { return }
        if drop { return finish(error: "aborted") }
        wrapUp()
    }
    func stopAll() { finish(error: nil, silent: true); shutMic() }

    private func permission(_ done: @escaping (Bool) -> Void) {
        SFSpeechRecognizer.requestAuthorization { s in
            guard s == .authorized else { return DispatchQueue.main.async { done(false) } }
            AVAudioApplication.requestRecordPermission { ok in DispatchQueue.main.async { done(ok) } }
        }
    }

    private func recogniser(_ lang: String) -> SFSpeechRecognizer? {
        if let r = recognisers[lang] { return r }
        let r = SFSpeechRecognizer(locale: Locale(identifier: lang)); recognisers[lang] = r
        return r
    }

    private func begin(_ lang: String) {
        guard let rec = recogniser(lang) else { return fail("language-not-supported") }
        guard rec.isAvailable else { return fail("network") }
        do { try openMic() } catch { return fail("audio-capture") }
        attach(rec)
        emit("start"); emit("audiostart")
    }

    /// Split from begin() so a test can feed it a recording instead of the microphone.
    func attach(_ rec: SFSpeechRecognizer) {
        let r = SFSpeechAudioBufferRecognitionRequest()
        r.shouldReportPartialResults = true
        r.taskHint = .dictation
        r.addsPunctuation = false
        if rec.supportsOnDeviceRecognition { r.requiresOnDeviceRecognition = true }   // nothing leaves the phone, and there's no one-minute limit
        lock.lock(); request = r; lock.unlock()
        let mine = id
        task = rec.recognitionTask(with: r) { [weak self] res, err in
            DispatchQueue.main.async {
                guard let self, self.id == mine, self.send != nil else { return }
                if let res { self.heard(res) }
                if res?.isFinal == true { return self.finish(error: nil) }
                if err != nil { self.finish(error: self.said ? nil : "no-speech") }
            }
        }
    }
    func feed(_ b: AVAudioPCMBuffer) { lock.lock(); let r = request; lock.unlock(); r?.append(b) }

    private func heard(_ res: SFSpeechRecognitionResult) {
        let best = res.bestTranscription.formattedString
        var all = [best]
        for t in res.transcriptions where all.count < alternatives && !all.contains(t.formattedString) { all.append(t.formattedString) }
        guard !best.isEmpty else { return }
        if !said { said = true; emit("speechstart") }
        latest = [all]
        result(final: res.isFinal)
        guard single, !ending, !res.isFinal else { return }
        // Like Safari's, a single listen ends by itself once they've gone quiet
        quiet?.invalidate(); quiet = Timer.scheduledTimer(withTimeInterval: 1.6, repeats: false) { [weak self] _ in self?.wrapUp() }
    }
    private func wrapUp() {
        guard !ending else { return }
        ending = true; quiet?.invalidate()
        lock.lock(); request?.endAudio(); request = nil; lock.unlock()
        let mine = id
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in     // if the last word on it never comes, go with what's there
            guard let self, self.id == mine, self.send != nil else { return }
            if self.said { self.result(final: true) }
            self.finish(error: self.said ? nil : "no-speech")
        }
    }
    private func fail(_ e: String) { finish(error: e) }
    private func finish(error: String?, silent: Bool = false) {
        quiet?.invalidate(); quiet = nil
        lock.lock(); request?.endAudio(); request = nil; lock.unlock()
        let s = send, n = id
        send = nil; task?.cancel(); task = nil
        if !silent, let s {
            if let error { s("window.__sdHear&&__sdHear(\(n),'error',\(Self.json(error)))") }
            s("window.__sdHear&&__sdHear(\(n),'end')")
        }
        // keep the microphone warm for the next answer, then let go of it so the orange dot goes out
        idle?.invalidate(); if engine.isRunning { idle = Timer.scheduledTimer(withTimeInterval: 25, repeats: false) { [weak self] _ in self?.shutMic() } }
    }
    private func emit(_ e: String) { send?("window.__sdHear&&__sdHear(\(id),'\(e)')") }
    private func result(final f: Bool) { send?("window.__sdHear&&__sdHear(\(id),'result',\(Self.json(latest)),\(f))") }
    static func json(_ v: Any) -> String { (try? JSONSerialization.data(withJSONObject: v, options: .fragmentsAllowed)).map { String(decoding: $0, as: UTF8.self) } ?? "null" }

    // MARK: the microphone
    private func openMic() throws {
        idle?.invalidate()
        if engine.isRunning, tapped { return }
        let s = AVAudioSession.sharedInstance()
        // playAndRecord with the loudspeaker: the lesson's voice stays loud while the microphone is open, instead of dropping to the earpiece
        try s.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothHFP, .allowBluetoothA2DP])
        try s.setActive(true)
        let input = engine.inputNode, f = input.outputFormat(forBus: 0)
        guard f.sampleRate > 0, f.channelCount > 0 else { throw NSError(domain: "Voice", code: 1) }
        if tapped { input.removeTap(onBus: 0) }
        input.installTap(onBus: 0, bufferSize: 1024, format: f) { [weak self] b, _ in self?.feed(b) }
        tapped = true
        engine.prepare(); try engine.start()
    }
    private func shutMic() {
        idle?.invalidate(); idle = nil
        engine.stop()
        if tapped { engine.inputNode.removeTap(onBus: 0); tapped = false }
        try? AVAudioSession.sharedInstance().setCategory(.playback)
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
    private func reopen() {
        guard tapped else { return }
        engine.stop(); engine.inputNode.removeTap(onBus: 0); tapped = false
        if send != nil { do { try openMic() } catch { fail("audio-capture") } }
    }
}
