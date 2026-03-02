const fs = require("fs");
let f1 = fs.readFileSync("backend/server.js", "utf8").split(/\r?\n/);
f1[33] = "    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));";
fs.writeFileSync("backend/server.js", f1.join("\r\n"));

let f2 = fs.readFileSync("frontend/src/pages/AdminDashboard.jsx", "utf8").split(/\r?\n/);
f2[95] = "                   <span className=\"text-xs font-bold px-2 py-0.5 rounded\">";
fs.writeFileSync("frontend/src/pages/AdminDashboard.jsx", f2.join("\r\n"));

let f3 = fs.readFileSync("frontend/src/pages/Dashboard.jsx", "utf8").split(/\r?\n/);
f3[37] = "      const { data } = await api.get(`/records/patient/${patientId}`);";
fs.writeFileSync("frontend/src/pages/Dashboard.jsx", f3.join("\r\n"));
console.log("Fixes applied successfully.");
