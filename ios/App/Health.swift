import HealthKit

/// Reads (never writes) Apple Health, only after they switch it on in Settings. Same shape as the Garmin sync the app already understands.
final class Health {
    private let store = HKHealthStore()
    private let bpm = HKUnit.count().unitDivided(by: .minute())
    private var types: Set<HKObjectType> {
        [HKObjectType.workoutType(), HKCategoryType(.sleepAnalysis), HKQuantityType(.restingHeartRate), HKQuantityType(.heartRateVariabilitySDNN),
         HKQuantityType(.stepCount), HKQuantityType(.bodyMass), HKQuantityType(.heartRate)]
    }
    func ask() async -> Bool {
        guard HKHealthStore.isHealthDataAvailable() else { return false }
        return (try? await store.requestAuthorization(toShare: [], read: types)) != nil
    }

    func read(days n: Int) async throws -> [String: Any] {
        guard HKHealthStore.isHealthDataAvailable() else { return ["days": [:], "activities": []] }
        let cal = Calendar.current, end = Date(), from = cal.date(byAdding: .day, value: -n, to: cal.startOfDay(for: end))!
        var days: [String: [String: Any]] = [:]
        func put(_ d: String, _ k: String, _ v: Double) { days[d, default: [:]][k] = v }
        for (t, u, k, sum) in [(HKQuantityType(.stepCount), HKUnit.count(), "steps", true), (HKQuantityType(.restingHeartRate), bpm, "rhr", false),
                               (HKQuantityType(.heartRateVariabilitySDNN), HKUnit.secondUnit(with: .milli), "hrv", false), (HKQuantityType(.bodyMass), HKUnit.gramUnit(with: .kilo), "kg", false)] {
            let q = HKStatisticsCollectionQueryDescriptor(predicate: .quantitySample(type: t, predicate: HKQuery.predicateForSamples(withStart: from, end: end)),
                                                          options: sum ? .cumulativeSum : .discreteAverage, anchorDate: from, intervalComponents: DateComponents(day: 1))
            guard let c = try? await q.result(for: store) else { continue }
            c.enumerateStatistics(from: from, to: end) { s, _ in
                if let v = (sum ? s.sumQuantity() : s.averageQuantity())?.doubleValue(for: u) { put(Self.day(s.startDate), k, v) }
            }
        }
        let sleep = try? await HKSampleQueryDescriptor(predicates: [.categorySample(type: HKCategoryType(.sleepAnalysis), predicate: HKQuery.predicateForSamples(withStart: from, end: end))],
                                                       sortDescriptors: [SortDescriptor(\.startDate)]).result(for: store)
        for (d, m) in Self.nights(sleep ?? []) { for (k, v) in m { put(d, k, v) } }

        let runs = try await HKSampleQueryDescriptor(predicates: [.workout(HKQuery.predicateForSamples(withStart: from, end: end))], sortDescriptors: [SortDescriptor(\.startDate)]).result(for: store)
        var acts: [[String: Any]] = []
        for w in runs {
            var a: [String: Any] = ["id": w.uuid.uuidString, "type": Self.kind(w.workoutActivityType), "start": Self.stamp(w.startDate), "dur": w.duration.rounded(), "app": w.sourceRevision.source.name]
            for t in [HKQuantityTypeIdentifier.distanceWalkingRunning, .distanceCycling, .distanceSwimming] {
                if let m = w.statistics(for: HKQuantityType(t))?.sumQuantity()?.doubleValue(for: .meter()), m > 0 { a["dist"] = m.rounded() }
            }
            if let h = w.statistics(for: HKQuantityType(.heartRate)) {
                if let v = h.averageQuantity()?.doubleValue(for: bpm) { a["hr"] = v.rounded() }
                if let v = h.maximumQuantity()?.doubleValue(for: bpm) { a["maxhr"] = v.rounded() }
            }
            if w.metadata?[HKMetadataKeyWasUserEntered] as? Bool == true { a["manual"] = 1 }
            acts.append(a)
        }
        return ["days": days, "activities": acts]
    }

    /// Sleep counts for the day they woke up. A watch and a phone can both record one night, so overlapping stretches count once.
    static func nights(_ s: [HKCategorySample]) -> [String: [String: Double]] {
        nights(s.map { ($0.value, $0.startDate, $0.endDate) })
    }
    static func nights(_ s: [(Int, Date, Date)]) -> [String: [String: Double]] {
        typealias V = HKCategoryValueSleepAnalysis
        var spans: [String: [(Date, Date)]] = [:], stages: [String: [String: [(Date, Date)]]] = [:]
        let asleep: Set<Int> = [V.asleepUnspecified.rawValue, V.asleepCore.rawValue, V.asleepDeep.rawValue, V.asleepREM.rawValue]
        for (v, a, b) in s where b > a {
            if (11..<18).contains(Calendar.current.component(.hour, from: a)) { continue }      // an afternoon nap isn't the night
            let d = day(b.addingTimeInterval(6 * 3600))        // asleep before midnight still belongs to the morning after
            if asleep.contains(v) { spans[d, default: []].append((a, b)) }
            let k = v == V.asleepDeep.rawValue ? "deep" : v == V.asleepREM.rawValue ? "rem" : v == V.asleepCore.rawValue ? "light" : v == V.awake.rawValue ? "awake" : ""
            if !k.isEmpty { stages[d, default: [:]][k, default: []].append((a, b)) }
        }
        var out: [String: [String: Double]] = [:]
        for (d, l) in spans {
            let m = union(l); guard m.minutes >= 30 else { continue }
            out[d] = ["sleepMin": m.minutes.rounded(), "bs": clock(m.start), "be": clock(m.end)]
            for (k, x) in stages[d] ?? [:] { out[d]![k] = union(x).minutes.rounded() }
        }
        return out
    }
    static func union(_ l: [(Date, Date)]) -> (minutes: Double, start: Date, end: Date) {
        var t = 0.0, last = Date.distantPast
        for (a, b) in l.sorted(by: { $0.0 < $1.0 }) where b > last { t += b.timeIntervalSince(max(a, last)); last = b }
        return (t / 60, l.map(\.0).min()!, l.map(\.1).max()!)
    }
    private static func clock(_ d: Date) -> Double { let c = Calendar.current.dateComponents([.hour, .minute], from: d); return Double(c.hour! * 60 + c.minute!) }
    private static let fmt: DateFormatter = { let f = DateFormatter(); f.locale = Locale(identifier: "en_US_POSIX"); f.dateFormat = "yyyy-MM-dd'T'HH:mm:ss"; return f }()
    static func stamp(_ d: Date) -> String { fmt.string(from: d) }
    static func day(_ d: Date) -> String { String(stamp(d).prefix(10)) }
    static func kind(_ t: HKWorkoutActivityType) -> String {
        switch t {
        case .running: return "running"
        case .cycling: return "cycling"
        case .swimming: return "swimming"
        case .walking: return "walking"
        case .hiking: return "hiking"
        case .traditionalStrengthTraining, .functionalStrengthTraining: return "strength_training"
        case .highIntensityIntervalTraining: return "hiit"
        case .yoga: return "yoga"
        case .rowing: return "rowing"
        case .surfingSports: return "surfing"
        case .coreTraining: return "core"
        default: return "other"
        }
    }
}
