import AppKit
// swift spell.swift fr : words in the pack the Mac's dictionary for that language doesn't know
let code = CommandLine.arguments[1], sc = NSSpellChecker.shared
guard let lang = sc.availableLanguages.first(where: { $0 == code }) ?? sc.availableLanguages.first(where: { $0.hasPrefix(code) }) else { print("no dictionary for \(code)"); exit(1) }
let P = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[2]))) as! [String: Any]
var T: [String] = []
for u in P["units"] as! [[String: Any]] {
  for d in u["d"] as! [[String]] { T.append(d[1]) }
  for p in u["p"] as! [[Any]] { T += p[0] as! [String] }
  for (_, l) in u["w"] as! [String: [[String]]] { T += l.map { $0[0] } }
  for f in u["f"] as! [[String]] { T.append(f[0]) }
  for q in (u["t"] as! [String: Any])["q"] as! [[String: Any]] { T += (q["b"] as! [[String]]).map { $0[0] }; T += ((q["a"] as? [[String]]) ?? []).flatMap { $0 }; if let r = q["r"] as? [String] { T.append(r[0]) } }
}
var bad: [String: String] = [:]
for t in Set(T) { let s = t.replacingOccurrences(of: "\\{[^}]*\\}", with: " ", options: .regularExpression); var at = 0; let n = s as NSString
  while at < n.length { let r = sc.checkSpelling(of: s, startingAt: at, language: lang, wrap: false, inSpellDocumentWithTag: 0, wordCount: nil); if r.location == NSNotFound || r.length == 0 { break }; bad[n.substring(with: r)] = t; at = r.location + r.length } }
print("\(lang): \(Set(T).count) lines, \(bad.count) unknown"); for (w, t) in bad.sorted(by: { $0.key < $1.key }) { print("  \(w)  ←  \(t.prefix(70))") }
