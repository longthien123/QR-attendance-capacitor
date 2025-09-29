import React, { useEffect, useState, useRef } from "react";
import { BrowserQRCodeReader } from "@zxing/browser";
import "./App.css";

function App() {
  const [history, setHistory] = useState([]);
  const scanned = useRef(new Set()); // 🔒 MSSV đã quét

  useEffect(() => {
    const codeReader = new BrowserQRCodeReader();
    codeReader.decodeFromVideoDevice(null, "video", (result, err) => {
      if (result) {
        const text = result.getText();
        if (text.startsWith("ATTEND:")) {
          const mssv = text.split(":")[1];
          if (!scanned.current.has(mssv)) {
            scanned.current.add(mssv);
            const time = new Date().toLocaleString();
            const record = { mssv, time };
            setHistory((prevH) => [...prevH, record]);
          }
        }
      }
    });
    return () => {
      if (typeof codeReader.stopContinuousDecode === 'function') {
        codeReader.stopContinuousDecode();
      }
      // Nếu không có stopContinuousDecode, không cần cleanup gì thêm
    };
  }, []);

  const resetHistory = () => {
    setHistory([]);
    scanned.current = new Set(); // reset để quét MSSV cũ lại được
  };

  const exportCSV = () => {
    let csv =
      "MSSV,ThoiGian\n" + history.map((r) => `${r.mssv},${r.time}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "attendance.csv";
    a.click();
  };

  return (
    <div className="container">
      <h2>📷 QR Attendance (Capacitor)</h2>
      <video id="video" width="400" height="300"></video>
      <div className="buttons">
        <button onClick={resetHistory}>Reset</button>
        <button onClick={exportCSV}>Export CSV</button>
      </div>
      <h3>Lịch sử điểm danh</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>MSSV</th>
            <th>Thời gian</th>
          </tr>
        </thead>
        <tbody>
          {history.map((h, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{h.mssv}</td>
              <td>{h.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
