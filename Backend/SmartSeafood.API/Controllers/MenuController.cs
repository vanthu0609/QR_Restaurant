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
    public class MenuController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public MenuController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var menu = await _context.MonHaiSan
                .OrderBy(item => item.TenMon)
                .ToListAsync();

            return Ok(menu);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> Get(int id)
        {
            var item = await _context.MonHaiSan.FindAsync(id);
            if (item == null)
            {
                return NotFound();
            }

            return Ok(item);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] CreateMenuItemRequest request)
        {
            var menuItem = new MonHaiSan
            {
                TenMon = request.TenMon,
                Gia = request.Gia,
                MoTa = request.MoTa ?? string.Empty,
                HinhAnh = request.HinhAnh ?? string.Empty,
                ConHang = request.ConHang
            };

            _context.MonHaiSan.Add(menuItem);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(Get), new { id = menuItem.Id }, menuItem);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Put(int id, [FromBody] UpdateMenuItemRequest request)
        {
            var menuItem = await _context.MonHaiSan.FindAsync(id);
            if (menuItem == null)
            {
                return NotFound();
            }

            menuItem.TenMon = request.TenMon;
            menuItem.Gia = request.Gia;
            menuItem.MoTa = request.MoTa ?? menuItem.MoTa;
            menuItem.HinhAnh = request.HinhAnh ?? menuItem.HinhAnh;
            menuItem.ConHang = request.ConHang;

            await _context.SaveChangesAsync();
            return Ok(menuItem);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var menuItem = await _context.MonHaiSan.FindAsync(id);
            if (menuItem == null)
            {
                return NotFound();
            }

            _context.MonHaiSan.Remove(menuItem);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        public class CreateMenuItemRequest
        {
            public string TenMon { get; set; }
            public decimal Gia { get; set; }
            public string? MoTa { get; set; }
            public string? HinhAnh { get; set; }
            public bool ConHang { get; set; }
        }

        public class UpdateMenuItemRequest
        {
            public string TenMon { get; set; }
            public decimal Gia { get; set; }
            public string? MoTa { get; set; }
            public string? HinhAnh { get; set; }
            public bool ConHang { get; set; }
        }
    }
}
