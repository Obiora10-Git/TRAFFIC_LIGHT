document.addEventListener("DOMContentLoaded", () => {
  const SERVICE = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
  const COMMAND = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
  const status = document.getElementById("esp_status");
  let characteristic = null;
  let busy = false;

  status.textContent = "Disconnected";

  document.getElementById("bluetooth_btn").addEventListener("click", async () => {
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [SERVICE] }],
      });
      device.addEventListener("gattserverdisconnected", () => {
        characteristic = null;
        status.textContent = "Disconnected";
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(SERVICE);
      characteristic = await service.getCharacteristic(COMMAND);
      status.textContent = "ESP32 connected";
    } catch (error) {
      status.textContent = error.message;
    }
  });

function setupButton(selector, designSelector, letter) {
  const designs = document.querySelectorAll(designSelector);
  document.querySelectorAll(selector).forEach((btn, i) => {
    btn.addEventListener("click", async () => {
      if (busy) return;
      busy = true;
      designs[i].classList.add("btn-active");

      if (characteristic) {
        try {
          await characteristic.writeValue(new TextEncoder().encode(letter));
        } catch (error) {
          status.textContent = error.message;
        }
      } else {
        status.textContent = "Not connected: command not sent";
      }

      setTimeout(() => {
        designs[i].classList.remove("btn-active");
        busy = false;
      }, 300);
    });
  });
}

  setupButton(".L_BTN", ".btn_L", "L");
  setupButton(".R_BTN", ".btn_R", "R");
  setupButton(".UP_BTN", ".btn_UP", "U");
  setupButton(".DN_BTN", ".btn_DN", "D");
});