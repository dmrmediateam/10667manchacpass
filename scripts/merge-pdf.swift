import PDFKit
let a = CommandLine.arguments
let out = PDFDocument()
for p in a[2...] { let d = PDFDocument(url: URL(fileURLWithPath: p))!; for i in 0..<d.pageCount { out.insert(d.page(at: i)!, at: out.pageCount) } }
out.write(to: URL(fileURLWithPath: a[1]))
print("pages", out.pageCount)
