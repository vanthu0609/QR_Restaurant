import React, { useEffect, useState } from 'react';
import axios from 'axios';

const statusFlow = {
  'Chờ xác nhận': 'Đang chế biến',
  'Đang chế biến': 'Hoàn thành',
  'Hoàn thành': null
};

const StaffPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5268/api/order');
      setOrders(response.data);
    } catch (err) {
      setError('Không thể tải đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  const advanceStatus = async order => {
    const next = statusFlow[order.trangThai];
    if (!next) return;

    try {
      await axios.patch(`http://localhost:5268/api/order/${order.id}/status`, {
        trangThai: next
      });
      loadOrders();
    } catch (err) {
      setError('Cập nhật trạng thái thất bại.');
    }
  };

  return (
    <section className="staff-page">
      <div className="section-header">
        <div>
          <span className="eyebrow">Phân hệ Nhân viên</span>
          <h1>Quản lý đơn hàng real-time</h1>
          <p>Nhận đơn mới, chuyển trạng thái và theo dõi tiến trình nấu ngay trên tablet hoặc desktop.</p>
        </div>
      </div>

      {loading ? (
        <div className="status-card">Đang tải danh sách đơn hàng...</div>
      ) : error ? (
        <div className="status-card status-error">{error}</div>
      ) : (
        <div className="order-grid">
          {orders.length === 0 && <div className="status-card">Hiện chưa có đơn mới.</div>}
          {orders.map(order => (
            <article key={order.id} className="order-card">
              <div className="order-card-header">
                <div>
                  <h2>Đơn bàn {order.tableName || order.tableId}</h2>
                  <span className="order-meta">{new Date(order.ngayTao).toLocaleString('vi-VN')}</span>
                </div>
                <span className={`order-status ${order.trangThai.replace(/\s+/g, '-').toLowerCase()}`}>
                  {order.trangThai}
                </span>
              </div>
              <div className="order-items">
                {order.items.map(item => (
                  <div key={`${order.id}-${item.menuItemId}`} className="order-item">
                    <strong>{item.tenMon}</strong>
                    <span>{item.soLuong} x {item.gia.toLocaleString('vi-VN')}đ</span>
                  </div>
                ))}
              </div>
              <div className="order-card-footer">
                <strong>Tổng: {order.tongTien.toLocaleString('vi-VN')} đ</strong>
                <button
                  className="menu-button"
                  onClick={() => advanceStatus(order)}
                  disabled={!statusFlow[order.trangThai]}
                >
                  {statusFlow[order.trangThai] ? `Chuyển sang ${statusFlow[order.trangThai]}` : 'Hoàn tất'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default StaffPage;
