const fs = require("fs");
let f2 = fs.readFileSync("src/pages/AdminDashboard.jsx", "utf8").split(/\r?\n/);
f2[95] = "                   <span className=\"text-xs font-bold px-2 py-0.5 rounded\">";
fs.writeFileSync("src/pages/AdminDashboard.jsx", f2.join("\r\n"));
console.log("AdminDashboard fixed.");
