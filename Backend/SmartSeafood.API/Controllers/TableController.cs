using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartSeafood.DAL;
using SmartSeafood.DAL.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SmartSeafood.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TableController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TableController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var tables = await _context.Bans
                .OrderBy(table => table.Id)
                .ToListAsync();

            return Ok(tables);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> Get(int id)
        {
            var table = await _context.Bans.FindAsync(id);
            if (table == null)
            {
                return NotFound();
            }
            return Ok(table);
        }

        [HttpGet("qr/{code}")]
        public async Task<IActionResult> GetByQr(string code)
        {
            var table = await _context.Bans.FirstOrDefaultAsync(b => b.MaQR == code);
            if (table == null)
            {
                return NotFound();
            }
            return Ok(table);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateTableRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.TenBan))
            {
                return BadRequest("Tên bàn không được để trống.");
            }

            var table = new Ban
            {
                TenBan = request.TenBan.Trim(),
                MaQR = GenerateQrCode(request.TenBan),
                TrangThai = "Trống"
            };

            _context.Bans.Add(table);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = table.Id }, table);
        }

        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateTableStatusRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.TrangThai))
            {
                return BadRequest("Trạng thái không được để trống.");
            }

            var table = await _context.Bans.FindAsync(id);
            if (table == null)
            {
                return NotFound();
            }

            table.TrangThai = request.TrangThai.Trim();
            await _context.SaveChangesAsync();
            return Ok(table);
        }

        private static string GenerateQrCode(string name)
        {
            var normalized = name.Trim().Replace(" ", "-").ToUpperInvariant();
            return $"{normalized}-{Guid.NewGuid():N}";
        }

        public class CreateTableRequest
        {
            public string TenBan { get; set; }
        }

        public class UpdateTableStatusRequest
        {
            public string TrangThai { get; set; }
        }
    }
}
