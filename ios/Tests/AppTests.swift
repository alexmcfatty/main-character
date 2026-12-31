import XCTest
import WebKit
import HealthKit
@testable import StayDelusional

@MainActor
final class AppTests: XCTestCase {
    var web: WKWebView { WebController.shared.web }

    func js(_ s: String) async throws -> Any? { try await web.callAsyncJavaScript(s, contentWorld: .page) }
    func until(_ s: String, _ secs: Double = 30) async throws {
        let end = Date().addingTimeInterval(secs)
        while Date() < end { if (try? await js("return !!(\(s))")) as? Bool == true { return }; try await Task.sleep(nanoseconds: 300_000_000) }
        XCTFail("Never happened: \(s)")
    }

    func testOpensWithThePhoneBehindIt() async throws {
        try await until("document.readyState==='complete'&&window.SDN")
        let r = try await js("""
          const j=await (await fetch('lang/fr.json')).json();localStorage.setItem('sdtest','1');
          const missing=(await fetch('nothing.json')).status, up=(await fetch('../../Info.plist')).status;
          return {origin:location.origin,secure:isSecureContext,ls:localStorage.getItem('sdtest'),fr:!!j,missing,up,sr:!!window.SDVOICE,cam:!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),notif:await SDN.notif('status')}
        """) as? [String: Any]
        print("PAGE", r ?? [:])
        XCTAssertEqual(r?["secure"] as? Bool, true); XCTAssertEqual(r?["ls"] as? String, "1"); XCTAssertEqual(r?["fr"] as? Bool, true)
        XCTAssertEqual(r?["missing"] as? Int, 404); XCTAssertEqual(r?["up"] as? Int, 404)
        XCTAssertEqual(r?["sr"] as? Bool, true); XCTAssertEqual(r?["cam"] as? Bool, true); XCTAssertEqual(r?["notif"] as? String, "ask")
    }

    // The server functions refuse other addresses, so these go through the phone. No sign-in here: being told so is the answer we want
    func testServerCallsGetThrough() async throws {
        try await until("window.SDN")
        let s = try await js("return (await fetch(MC_CONFIG.STRAVA_FN,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status") as? Int
        XCTAssertEqual(s, 401)
        let no = try await js("try{await webkit.messageHandlers.sd.postMessage({m:'call',a:{url:'https://example.com/'}});return 'reached'}catch(e){return String(e.message||e)}") as? String
        XCTAssertTrue(no?.contains("Not allowed") == true, no ?? "nil")
    }

    func testMicrophoneStandInBehavesLikeSafaris() async throws {
        try await until("window.SDVOICE")
        let r = try await js("""
          const h=webkit.messageHandlers,r=new SpeechRecognition(),L=[];r.interimResults=true;r.maxAlternatives=3;let id=0;
          for(const k of ['start','audiostart','speechstart','error','end'])r['on'+k]=e=>L.push(k+(e.error?':'+e.error:''));
          r.onresult=e=>L.push([...e.results].map(x=>x[0].transcript).join(' ')+(e.results[0].isFinal?'!':''));
          r._id=77;__sdHearNow(r);
          __sdHear(77,'start');__sdHear(76,'result',[['old']],true);__sdHear(77,'result',[['je suis','je suit']],false);__sdHear(77,'result',[['je suis ici']],true);__sdHear(77,'end');__sdHear(77,'result',[['late']],true);
          return L
        """) as? [String]
        XCTAssertEqual(r, ["start", "je suis", "je suis ici!", "end"])
    }

    func testLessonPageMayUseTheMicrophone() async throws {
        try await until("window.SDN&&typeof show==='function'")
        let ok = try await js("show('lang');for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,250));const f=document.querySelector('#v-lang iframe'),w=f&&f.contentWindow;if(w&&w.SDVOICE&&w.webkitSpeechRecognition&&w.document.readyState==='complete')return true}return false") as? Bool
        XCTAssertEqual(ok, true)
        let src = try await js("return (await (await fetch('lang.html')).text()).includes('canHear=()=>!!SRC&&!G.set.nosr;')") as? Bool
        XCTAssertEqual(src, true)
    }

    func testSiegeTurnsThePhone() async throws {
        try await until("window.SDN&&typeof show==='function'")
        _ = try await js("show('siege')"); try await until("innerWidth>innerHeight", 10)
        _ = try await js("show('hq')"); try await until("innerWidth<innerHeight", 10)
    }

    func testRemindersKeepTheRules() async throws {
        try await until("window.SDN")
        let r = try await js("""
          const now=new Date(2027,0,4,6,0).getTime(),days={};for(let i=0;i<7;i++)days['2027-01-'+String(4+i).padStart(2,'0')]={tr:'Leg day',at:'17:30',done:false};
          const L=SDN.nudges({prefs:{lunch:true},days,food:{'2027-01-04':[1,0,0,0]},lab:true,t:{d:'2027-01-04',q:{std:0,track:0,sn:0},streak:9,left:2,ph:1,z:{}}},now);
          const by={};L.forEach(x=>(by[x.id.slice(0,10)]=by[x.id.slice(0,10)]||[]).push(x));let gap=1e9;Object.values(by).forEach(a=>a.forEach((x,i)=>{if(i)gap=Math.min(gap,(x.at-a[i-1].at)/6e4)}));
          return {n:L.length,gap,most:Math.max(...Object.values(by).map(a=>a.length)),brek:L.some(x=>x.id==='2027-01-04brekkie'),streak:L.some(x=>x.k==='streak'),off:SDN.nudges({prefs:{plan:false,train:false,meals:false,weekly:false},days,t:{d:'2027-01-04'}},now).length}
        """) as? [String: Any]
        print("NUDGES", r ?? [:])
        XCTAssertLessThanOrEqual(r?["n"] as? Int ?? 99, 60); XCTAssertGreaterThanOrEqual(r?["gap"] as? Int ?? 0, 60); XCTAssertLessThanOrEqual(r?["most"] as? Int ?? 99, 8)
        XCTAssertEqual(r?["brek"] as? Bool, false); XCTAssertEqual(r?["streak"] as? Bool, true); XCTAssertEqual(r?["off"] as? Int, 0)
    }

    func testOneNightFromTwoDevicesCountsOnce() {
        let c = Calendar.current, d = c.date(from: DateComponents(year: 2027, month: 1, day: 3, hour: 22))!, h = { (x: Double) in d.addingTimeInterval(x * 3600) }
        let core = HKCategoryValueSleepAnalysis.asleepCore.rawValue, any = HKCategoryValueSleepAnalysis.asleepUnspecified.rawValue
        let n = Health.nights([(core, h(0), h(4)), (any, h(0.5), h(8)), (core, h(16), h(17))])     // the last one is a 2 pm nap
        XCTAssertEqual(n["2027-01-04"]?["sleepMin"], 480); XCTAssertEqual(n["2027-01-04"]?["bs"], 22 * 60); XCTAssertEqual(n["2027-01-04"]?["be"], 6 * 60); XCTAssertEqual(n.count, 1)
    }
}
