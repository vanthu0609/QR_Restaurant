import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

const AdminPage = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ tenMon: '', gia: 0, moTa: '', hinhAnh: '', conHang: true });
  const [editingId, setEditingId] = useState(null);
  const [tableName, setTableName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadMenu = async () => {
    try {
      const response = await axios.get('http://localhost:5268/api/menu');
      setMenuItems(response.data);
    } catch (err) {
      setError('Không thể tải menu.');
    }
  };

  const loadTables = async () => {
    try {
      const response = await axios.get('http://localhost:5268/api/table');
      setTables(response.data);
    } catch (err) {
      setError('Không thể tải danh sách bàn.');
    }
  };

  const loadOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5268/api/order');
      setOrders(response.data);
    } catch (err) {
      setError('Không thể tải đơn hàng.');
    }
  };

  useEffect(() => {
    loadMenu();
    loadTables();
    loadOrders();
  }, []);

  const handleChange = event => {
    const { name, value, type, checked } = event.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : name === 'gia' ? Number(value) : value
    }));
  };

  const handleEdit = item => {
    setEditingId(item.id);
    setForm({
      tenMon: item.tenMon,
      gia: item.gia,
      moTa: item.moTa || '',
      hinhAnh: item.hinhAnh || '',
      conHang: item.conHang
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ tenMon: '', gia: 0, moTa: '', hinhAnh: '', conHang: true });
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.tenMon || form.gia <= 0) {
      setError('Vui lòng nhập tên món và giá hợp lệ.');
      return;
    }

    try {
      if (editingId) {
        await axios.put(`http://localhost:5268/api/menu/${editingId}`, {
          tenMon: form.tenMon,
          gia: form.gia,
          moTa: form.moTa,
          hinhAnh: form.hinhAnh,
          conHang: form.conHang
        });
        setSuccess('Cập nhật món thành công.');
      } else {
        await axios.post('http://localhost:5268/api/menu', {
          tenMon: form.tenMon,
          gia: form.gia,
          moTa: form.moTa,
          hinhAnh: form.hinhAnh,
          conHang: form.conHang
        });
        setSuccess('Thêm món mới thành công.');
      }
      resetForm();
      loadMenu();
    } catch (err) {
      setError('Lưu thông tin món thất bại.');
    }
  };

  const handleDelete = async id => {
    try {
      await axios.delete(`http://localhost:5268/api/menu/${id}`);
      loadMenu();
    } catch (err) {
      setError('Xóa món thất bại.');
    }
  };

  const handleCreateTable = async event => {
    event.preventDefault();
    if (!tableName) {
      setError('Tên bàn không được để trống.');
      return;
    }
    try {
      await axios.post('http://localhost:5268/api/table', { tenBan: tableName });
      setTableName('');
      setSuccess('Tạo bàn mới thành công.');
      loadTables();
    } catch (err) {
      console.error(err);
      setError('Tạo bàn thất bại.');
    }
  };

  const getTableLink = qr => {
    const origin = window?.location?.origin || 'http://localhost:5173';
    return `${origin}/?table=${encodeURIComponent(qr)}`;
  };

  const handleCopyLink = async link => {
    try {
      await navigator.clipboard.writeText(link);
      setSuccess('Đã sao chép đường dẫn QR vào clipboard.');
    } catch {
      setError('Không sao chép được. Vui lòng thử lại.');
    }
  };

  const income = useMemo(() => orders.reduce((sum, order) => sum + Number(order.tongTien || 0), 0), [orders]);

  const topItems = useMemo(() => {
    const map = {};
    orders.forEach(order => {
      (order.items || []).forEach(item => {
        map[item.tenMon] = (map[item.tenMon] || 0) + item.soLuong;
      });
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [orders]);

  return (
    <section className="admin-page">
      <div className="section-header">
        <div>
          <span className="eyebrow">Phân hệ Quản lý</span>
          <h1>Quản lý menu, bàn và doanh thu</h1>
          <p>Thêm sửa menu, tạo bàn mới và theo dõi báo cáo doanh thu ngay trên manager dashboard.</p>
        </div>
      </div>

      {error && <div className="status-card status-error">{error}</div>}
      {success && <div className="status-card status-success">{success}</div>}

      <div className="admin-grid">
        <div className="admin-card">
          <h2>Quản lý thực đơn</h2>
          <form className="admin-form" onSubmit={handleSubmit}>
            <label>
              Tên món
              <input name="tenMon" value={form.tenMon} onChange={handleChange} placeholder="Tên món" />
            </label>
            <label>
              Giá (VNĐ)
              <input name="gia" type="number" value={form.gia} onChange={handleChange} placeholder="Giá" />
            </label>
            <label>
              Mô tả
              <textarea name="moTa" value={form.moTa} onChange={handleChange} placeholder="Mô tả món"></textarea>
            </label>
            <label>
              Hình ảnh
              <input name="hinhAnh" value={form.hinhAnh} onChange={handleChange} placeholder="Đường dẫn ảnh" />
            </label>
            <label className="checkbox-label">
              <input name="conHang" type="checkbox" checked={form.conHang} onChange={handleChange} />
              Còn hàng
            </label>
            <div className="form-actions">
              <button type="submit" className="menu-button">{editingId ? 'Cập nhật món' : 'Thêm món mới'}</button>
              {editingId && <button type="button" className="menu-button secondary" onClick={resetForm}>Hủy</button>}
            </div>
          </form>

          <div className="admin-list">
            {menuItems.map(item => (
              <div key={item.id} className="admin-list-item">
                <div>
                  <strong>{item.tenMon}</strong>
                  <p>{item.gia.toLocaleString('vi-VN')} đ</p>
                </div>
                <div className="admin-list-actions">
                  <button className="small-button" onClick={() => handleEdit(item)}>Sửa</button>
                  <button className="small-button secondary" onClick={() => handleDelete(item.id)}>Xóa</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-card">
          <h2>Quản lý bàn</h2>
          <form className="admin-form" onSubmit={handleCreateTable}>
            <label>
              Tên bàn
              <input value={tableName} onChange={e => setTableName(e.target.value)} placeholder="Bàn số 4" />
            </label>
            <button type="submit" className="menu-button">Tạo bàn mới</button>
          </form>

          <div className="table-list">
            {tables.map(table => {
              const link = getTableLink(table.maQR);
              return (
                <div key={table.id} className="table-card">
                  <div className="table-card-info">
                    <strong>{table.tenBan}</strong>
                    <p>{table.trangThai}</p>
                    <small>QR code: {table.maQR}</small>
                    <small className="table-link">Liên kết: {link}</small>
                  </div>
                  <div className="table-card-qr">
                    <QRCodeSVG value={link} size={110} />
                    <button type="button" className="small-button" onClick={() => handleCopyLink(link)}>
                      Sao chép link QR
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="admin-card admin-summary">
          <h2>Thống kê nhanh</h2>
          <div className="summary-item">
            <span>Doanh thu</span>
            <strong>{income.toLocaleString('vi-VN')} đ</strong>
          </div>
          <div className="summary-item">
            <span>Đơn hàng</span>
            <strong>{orders.length}</strong>
          </div>
          <div className="summary-item">
            <span>Món bán chạy</span>
            <ul>
              {topItems.length === 0 && <li>Chưa có đơn hàng</li>}
              {topItems.map(([name, count]) => (
                <li key={name}>{name} — {count} phần</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminPage;
