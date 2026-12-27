import Foundation
// Reads lines on stdin, writes {line: [[word, how it's said in Latin letters]]} using the Mac's own Japanese and Chinese dictionaries.
let code = CommandLine.arguments[1], ja = code == "ja"
var out: [String: [[String]]] = [:]
while let line = readLine() {
  let ns = line as NSString, loc = Locale(identifier: ja ? "ja_JP" : "zh_CN") as CFLocale
  let tk = CFStringTokenizerCreate(nil, line as CFString, CFRangeMake(0, ns.length), kCFStringTokenizerUnitWordBoundary, loc)
  var r: [[String]] = []
  while CFStringTokenizerAdvanceToNextToken(tk).rawValue != 0 {
    let g = CFStringTokenizerGetCurrentTokenRange(tk), s = ns.substring(with: NSRange(location: g.location, length: g.length))
    var l = (CFStringTokenizerCopyCurrentTokenAttribute(tk, kCFStringTokenizerAttributeLatinTranscription) as? String) ?? ""
    if l.isEmpty, s.unicodeScalars.contains(where: { $0.value > 0x2E7F && !CharacterSet.punctuationCharacters.contains($0) }) { let m = NSMutableString(string: s); CFStringTransform(m, nil, kCFStringTransformToLatin, false); l = m as String }
    r.append([s, l])
  }
  out[line] = r
}
print(String(data: try! JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
