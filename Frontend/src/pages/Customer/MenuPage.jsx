import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const customizeOptions = [
  'Nướng mỡ hành',
  'Hấp thái',
  'Nướng phô mai',
  'Ít cay',
  'Không hành',
  'Thêm gừng'
];

const MenuPage = () => {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tableInput, setTableInput] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableReady, setTableReady] = useState(false);
  const [tableLabel, setTableLabel] = useState('');
  const [selectedOption, setSelectedOption] = useState(customizeOptions[0]);
  const [cart, setCart] = useState([]);
  const [orderMessage, setOrderMessage] = useState('');
  const [orderStatus, setOrderStatus] = useState(null);

  const parseTableInput = input => {
    const trimmed = input?.trim() || '';
    if (!trimmed) return '';

    try {
      const url = new URL(trimmed);
      const tableParam = url.searchParams.get('table');
      if (tableParam) {
        return tableParam;
      }
    } catch {
      // not a URL
    }

    const queryIndex = trimmed.toLowerCase().indexOf('table=');
    if (queryIndex !== -1) {
      return trimmed.slice(queryIndex + 6).trim();
    }

    return trimmed;
  };

  const detectTable = async inputValue => {
    const normalizedInput = parseTableInput(inputValue);
    if (!normalizedInput) {
      setError('Vui lòng nhập mã bàn hoặc số bàn.');
      return;
    }

    try {
      const numericId = Number(normalizedInput);
      const response = Number.isInteger(numericId) && numericId > 0
        ? await axios.get(`http://localhost:5268/api/table/${numericId}`)
        : await axios.get(`http://localhost:5268/api/table/qr/${encodeURIComponent(normalizedInput)}`);

      setSelectedTable(response.data);
      setTableLabel(response.data.tenBan || response.data.maQR || normalizedInput);
      setTableReady(true);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Không tìm thấy bàn. Vui lòng kiểm tra lại mã hoặc số bàn.');
      setTableReady(false);
    }
  };

  useEffect(() => {
    loadMenu();
    const params = new URLSearchParams(window.location.search);
    const tableQuery = params.get('table');
    if (tableQuery) {
      setTableInput(tableQuery);
      detectTable(tableQuery);
    }
  }, []);

  const loadMenu = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5268/api/menu');
      setMenu(response.data);
    } catch (err) {
      console.error('Lỗi khi tải thực đơn:', err);
      setError('Không thể tải thực đơn. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleTableSubmit = async event => {
    event.preventDefault();
    await detectTable(tableInput);
  };

  const addToCart = item => {
    const existing = cart.find(line => line.id === item.id && line.note === selectedOption);
    if (existing) {
      setCart(prev => prev.map(line => line === existing ? { ...line, quantity: line.quantity + 1 } : line));
    } else {
      setCart(prev => [
        ...prev,
        {
          id: item.id,
          tenMon: item.tenMon,
          gia: item.gia,
          quantity: 1,
          note: selectedOption,
          conHang: item.conHang
        }
      ]);
    }
  };

  const updateQuantity = (productId, quantity) => {
    setCart(prev => prev
      .map(line => line.id === productId ? { ...line, quantity } : line)
      .filter(line => line.quantity > 0)
    );
  };

  const removeFromCart = productId => {
    setCart(prev => prev.filter(line => line.id !== productId));
  };

  const totalPrice = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.gia * item.quantity, 0);
  }, [cart]);

  const placeOrder = async () => {
    if (!tableReady || !selectedTable) {
      setError('Vui lòng nhận diện bàn trước khi đặt món.');
      return;
    }
    if (cart.length === 0) {
      setError('Giỏ hàng đang trống.');
      return;
    }

    setError(null);
    try {
      const response = await axios.post('http://localhost:5268/api/order', {
        tableId: selectedTable.id,
        items: cart.map(item => ({
          menuItemId: item.id,
          soLuong: item.quantity,
          ghiChu: item.note
        }))
      });
      setOrderMessage(`Đặt món thành công! Mã đơn: ${response.data.id}`);
      setOrderStatus(response.data.trangThai);
      setCart([]);
    } catch (err) {
      console.error(err);
      setError('Đặt món thất bại. Vui lòng thử lại.');
    }
  };

  return (
    <main className="customer-page">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Khách hàng</span>
          <h1>Đặt món ngay tại bàn</h1>
          <p>Nhập bàn hoặc quét QR trên bàn để xem thực đơn, thêm vào giỏ và gửi đơn ngay lập tức.</p>
        </div>
        <div className="hero-panel">
          <p>Mã bàn</p>
          <strong>{tableReady ? tableLabel : 'Chưa nhận diện'}</strong>
        </div>
      </section>

      <section className="table-check">
        <form onSubmit={handleTableSubmit} className="table-form">
          <label>
            Nhập số bàn / mã QR
            <input
              value={tableInput}
              onChange={e => setTableInput(e.target.value)}
              placeholder="VD: 1 hoặc TABLE-1-QR"
            />
          </label>
          <button type="submit" className="menu-button">Nhận diện bàn</button>
        </form>
      </section>

      <section className="customer-actions">
        <div className="customize-box">
          <p>Chọn yêu cầu đặc chế</p>
          <select value={selectedOption} onChange={e => setSelectedOption(e.target.value)}>
            {customizeOptions.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="order-summary">
          <strong>Tạm tính</strong>
          <span>{totalPrice.toLocaleString('vi-VN')} đ</span>
          <button className="menu-button" onClick={placeOrder}>Gửi đơn</button>
        </div>
      </section>

      {orderMessage && <div className="status-card status-success">{orderMessage} - Trạng thái: {orderStatus}</div>}
      {error && <div className="status-card status-error">{error}</div>}

      {loading ? (
        <div className="status-card">Đang tải thực đơn...</div>
      ) : (
        <section className="menu-grid">
          {menu.map(mon => (
            <article key={mon.id} className="menu-card">
              <div className="menu-card-media">
                <img src={mon.hinhAnh || '/images/placeholder.jpg'} alt={mon.tenMon} />
              </div>
              <div className="menu-card-body">
                <div className="menu-card-header">
                  <h2>{mon.tenMon}</h2>
                  <span className={`menu-badge ${mon.conHang ? 'available' : 'soldout'}`}>
                    {mon.conHang ? 'Còn hàng' : 'Hết hàng'}
                  </span>
                </div>
                <p className="menu-description">{mon.moTa}</p>
                <div className="menu-card-footer">
                  <strong className="menu-price">{mon.gia.toLocaleString('vi-VN')} đ</strong>
                  <button
                    className="menu-button"
                    disabled={!mon.conHang}
                    onClick={() => addToCart(mon)}
                  >
                    Thêm vào giỏ
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="cart-section">
        <h2>Giỏ hàng</h2>
        {cart.length === 0 ? (
          <div className="status-card">Giỏ hàng đang trống.</div>
        ) : (
          <div className="cart-list">
            {cart.map(item => (
              <div key={`${item.id}-${item.note}`} className="cart-row">
                <div>
                  <strong>{item.tenMon}</strong>
                  <p>{item.note}</p>
                </div>
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                </div>
                <span>{(item.gia * item.quantity).toLocaleString('vi-VN')} đ</span>
                <button className="small-button secondary" onClick={() => removeFromCart(item.id)}>Xóa</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default MenuPage;
