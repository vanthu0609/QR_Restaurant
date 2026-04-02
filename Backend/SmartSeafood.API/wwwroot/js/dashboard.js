const dbStatus = document.getElementById("dbStatus");
const serverTime = document.getElementById("serverTime");

async function refreshHealth() {
  try {
    const response = await fetch("/health");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();

    dbStatus.textContent = result.databaseConnection ? "Kết nối OK" : "Không thể kết nối";
    dbStatus.className = "status-badge " + (result.databaseConnection ? "success" : "danger");
    serverTime.textContent = new Date(result.serverTime).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  } catch (error) {
    dbStatus.textContent = "Lỗi kiểm tra";
    dbStatus.className = "status-badge danger";
    serverTime.textContent = "--";
  }
}

window.addEventListener("DOMContentLoaded", refreshHealth);
