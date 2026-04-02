using System.Collections.Generic;
using System.Linq;
using SmartSeafood.DAL;
using SmartSeafood.DAL.Entities;

namespace SmartSeafood.BAL.Services
{
    public class MenuService
    {
        private readonly ApplicationDbContext _db;

        public MenuService(ApplicationDbContext db)
        {
            _db = db;
        }

        public List<MonHaiSan> LấyDanhSachThựcĐơn()
        {
            return _db.MonHaiSan
                .OrderBy(item => item.TenMon)
                .ToList();
        }
    }
}