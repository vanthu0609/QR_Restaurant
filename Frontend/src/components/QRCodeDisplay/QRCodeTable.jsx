import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const QRCodeTable = ({ tableId }) => {
    // Khi khách dùng camera điện thoại quét, sẽ tự mở link này trên trình duyệt
    const orderUrl = `http://localhost:5173/menu?table=${tableId}`;

    return (
        <div style={{ textAlign: 'center', padding: '20px', border: '2px dashed #1890ff', borderRadius: '10px', width: '250px' }}>
            <h3 style={{ color: '#0050b3' }}>Mời Quý Khách Quét Mã</h3>
            <p>Bàn Số: <strong>{tableId}</strong></p>
            
            {/* Render ra hình ảnh QR Code */}
            <QRCodeCanvas value={orderUrl} size={180} level={"H"} />
            
            <p style={{ fontSize: '12px', marginTop: '10px' }}>Để xem thực đơn và gọi món</p>
        </div>
    );
};

export default QRCodeTable;