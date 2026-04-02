using Microsoft.EntityFrameworkCore;
using SmartSeafood.DAL.Entities; // Gọi tới các file class như MonHaiSan.cs

namespace SmartSeafood.DAL
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        // Khai báo các bảng trong database
        public DbSet<MonHaiSan> MonHaiSan { get; set; }
        public DbSet<Ban> Bans { get; set; }
        public DbSet<DonHang> DonHangs { get; set; }
        public DbSet<DonHangChiTiet> DonHangChiTiets { get; set; }

        // Sau này bạn thêm tiếp các bảng khác vào đây:
        // public DbSet<Ban> Ban { get; set; }
        // public DbSet<DonHang> DonHang { get; set; }
    }
}