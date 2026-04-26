const pdfParse = require("pdf-parse");
console.log("pdfParse type:", typeof pdfParse);
console.log("pdfParse keys:", Object.keys(pdfParse));

try {
  const testBuffer = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Title (Test) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF");
  const parser = new pdfParse.PDFParse(Uint8Array.from(testBuffer));
  console.log("PDFParse instance created");
  parser.getText().then(text => {
    console.log("getText() success:", text);
  }).catch(err => {
    console.log("getText() failed:", err.message);
  });
} catch (err) {
  console.log("PDFParse usage failed:", err.message);
}
