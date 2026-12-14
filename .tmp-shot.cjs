const http = require("http");
const fs = require("fs");
const { spawn } = require("child_process");

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333;
const URL = "http://localhost:4212/?only=liquid-call-cta&theme=light";

function get(path) {
  return new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port: PORT, path }, (r) => {
      let d = "";
      r.on("data", (c) => (d += c));
      r.on("end", () => res(JSON.parse(d)));
    }).on("error", rej);
  });
}

(async () => {
  const chrome = spawn(CHROME, [
    "--headless=new", "--enable-unsafe-swiftshader", "--use-gl=angle",
    "--use-angle=swiftshader", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1440,900", "--remote-debugging-port=" + PORT, URL,
  ], { stdio: "ignore" });

  await new Promise((r) => setTimeout(r, 4000));
  const tabs = await get("/json/list");
  const page = tabs.find((t) => t.type === "page");
  const WebSocket = require("ws");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  ws.on("message", (m) => {
    const msg = JSON.parse(m);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result); pending.delete(msg.id); }
  });
  const send = (method, params) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  await new Promise((r) => ws.on("open", r));
  await new Promise((r) => setTimeout(r, 1500));

  const box = await send("Runtime.evaluate", {
    expression: "JSON.stringify(document.querySelector('.lcc-main').getBoundingClientRect())",
    returnByValue: true,
  });
  const r = JSON.parse(box.result.value);
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;

  const shot = async (name) => {
    const s = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(name, Buffer.from(s.data, "base64"));
  };

  // move near the right edge of the capsule -> neck forms
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: cx + 150, y: cy, pointerType: "mouse" });
  await new Promise((r2) => setTimeout(r2, 400));
  await shot(".tmp-lcc-neck.png");

  // move far -> the drop detaches
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: cx + 190, y: cy - 40, pointerType: "mouse" });
  await new Promise((r2) => setTimeout(r2, 500));
  await shot(".tmp-lcc-drop.png");

  ws.close();
  chrome.kill();
  console.log("done");
  process.exit(0);
})();
