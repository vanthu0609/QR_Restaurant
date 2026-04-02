using System.ComponentModel.DataAnnotations;

namespace SmartSeafood.DAL.Entities
{
    public class MonHaiSan
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string TenMon { get; set; }
        
        public decimal Gia { get; set; }
        
        public string MoTa { get; set; }
        
        public string HinhAnh { get; set; }
        
        public bool ConHang { get; set; } = true;
    }
}