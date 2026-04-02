using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartSeafood.DAL;
using SmartSeafood.DAL.Entities;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SmartSeafood.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrderController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var orders = await _context.DonHangs
                .Include(o => o.ChiTiet!)
                    .ThenInclude(c => c.MonHaiSan)
                .Include(o => o.Ban)
                .OrderByDescending(o => o.NgayTao)
                .ToListAsync();

            var result = orders.Select(MapOrderResponse);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await _context.DonHangs
                .Include(o => o.ChiTiet!)
                    .ThenInclude(c => c.MonHaiSan)
                .Include(o => o.Ban)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound();
            }

            return Ok(MapOrderResponse(order));
        }

        [HttpGet("table/{tableId:int}")]
        public async Task<IActionResult> GetByTable(int tableId)
        {
            var orders = await _context.DonHangs
                .Where(o => o.BanId == tableId)
                .Include(o => o.ChiTiet!)
                    .ThenInclude(c => c.MonHaiSan)
                .Include(o => o.Ban)
                .OrderByDescending(o => o.NgayTao)
                .ToListAsync();

            return Ok(orders.Select(MapOrderResponse));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateOrderRequest request)
        {
            if (request.TableId <= 0 || request.Items == null || !request.Items.Any())
            {
                return BadRequest("Đơn hàng phải có bàn và ít nhất 1 món.");
            }

            var table = await _context.Bans.FindAsync(request.TableId);
            if (table == null)
            {
                return BadRequest("Bàn không tồn tại.");
            }

            var menuIds = request.Items.Select(i => i.MenuItemId).Distinct().ToList();
            var menuItems = await _context.MonHaiSan
                .Where(item => menuIds.Contains(item.Id))
                .ToDictionaryAsync(item => item.Id);

            var invalid = request.Items
                .Where(i => !menuItems.ContainsKey(i.MenuItemId) || !menuItems[i.MenuItemId].ConHang)
                .ToList();

            if (invalid.Any())
            {
                return BadRequest("Một hoặc nhiều món trong giỏ không hợp lệ hoặc đã hết hàng.");
            }

            var order = new DonHang
            {
                BanId = table.Id,
                TrangThai = "Chờ xác nhận",
                TongTien = 0m,
                ChiTiet = new List<DonHangChiTiet>()
            };

            foreach (var item in request.Items)
            {
                if (item.SoLuong <= 0)
                {
                    return BadRequest("Số lượng món phải lớn hơn 0.");
                }

                var menuItem = menuItems[item.MenuItemId];
                order.ChiTiet.Add(new DonHangChiTiet
                {
                    MonHaiSanId = menuItem.Id,
                    SoLuong = item.SoLuong,
                    Gia = menuItem.Gia,
                    GhiChu = item.GhiChu
                });
                order.TongTien += menuItem.Gia * item.SoLuong;
            }

            if (table.TrangThai == "Trống")
            {
                table.TrangThai = "Đang phục vụ";
            }

            _context.DonHangs.Add(order);
            await _context.SaveChangesAsync();

            var response = MapOrderResponse(order);
            return CreatedAtAction(nameof(GetById), new { id = order.Id }, response);
        }

        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateOrderStatusRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.TrangThai))
            {
                return BadRequest("Trạng thái mới không thể rỗng.");
            }

            var order = await _context.DonHangs.Include(o => o.Ban).FirstOrDefaultAsync(o => o.Id == id);
            if (order == null)
            {
                return NotFound();
            }

            var newStatus = request.TrangThai.Trim();
            order.TrangThai = newStatus;

            if (order.Ban != null && newStatus == "Hoàn thành")
            {
                var hasActiveOrders = await _context.DonHangs
                    .AnyAsync(o => o.BanId == order.BanId && o.Id != order.Id && o.TrangThai != "Hoàn thành");

                if (!hasActiveOrders)
                {
                    order.Ban.TrangThai = "Trống";
                }
            }
            else if (order.Ban != null && newStatus == "Đang chế biến")
            {
                if (order.Ban.TrangThai == "Trống")
                {
                    order.Ban.TrangThai = "Đang phục vụ";
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { order.Id, order.TrangThai });
        }

        private static OrderResponse MapOrderResponse(DonHang order)
        {
            return new OrderResponse
            {
                Id = order.Id,
                TableId = order.BanId,
                TableName = order.Ban?.TenBan ?? string.Empty,
                TrangThai = order.TrangThai,
                TongTien = order.TongTien,
                NgayTao = order.NgayTao,
                Items = order.ChiTiet?.Select(item => new OrderItemResponse
                {
                    MenuItemId = item.MonHaiSanId,
                    TenMon = item.MonHaiSan?.TenMon ?? string.Empty,
                    Gia = item.Gia,
                    SoLuong = item.SoLuong,
                    GhiChu = item.GhiChu,
                    ThanhTien = item.Gia * item.SoLuong
                }).ToList() ?? new List<OrderItemResponse>()
            };
        }

        public class CreateOrderRequest
        {
            public int TableId { get; set; }
            public List<CreateOrderItemRequest> Items { get; set; } = new();
        }

        public class CreateOrderItemRequest
        {
            public int MenuItemId { get; set; }
            public int SoLuong { get; set; }
            public string? GhiChu { get; set; }
        }

        public class UpdateOrderStatusRequest
        {
            public string TrangThai { get; set; }
        }

        public class OrderResponse
        {
            public int Id { get; set; }
            public int TableId { get; set; }
            public string TableName { get; set; }
            public string TrangThai { get; set; }
            public decimal TongTien { get; set; }
            public DateTime NgayTao { get; set; }
            public List<OrderItemResponse> Items { get; set; } = new();
        }

        public class OrderItemResponse
        {
            public int MenuItemId { get; set; }
            public string TenMon { get; set; }
            public int SoLuong { get; set; }
            public decimal Gia { get; set; }
            public string? GhiChu { get; set; }
            public decimal ThanhTien { get; set; }
        }
    }
}
