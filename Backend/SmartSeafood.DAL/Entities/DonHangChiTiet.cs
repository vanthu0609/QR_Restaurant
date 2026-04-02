using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SmartSeafood.DAL.Entities
{
    public class DonHangChiTiet
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int DonHangId { get; set; }

        [ForeignKey(nameof(DonHangId))]
        [JsonIgnore]
        public DonHang? DonHang { get; set; }

        [Required]
        public int MonHaiSanId { get; set; }

        [ForeignKey(nameof(MonHaiSanId))]
        public MonHaiSan? MonHaiSan { get; set; }

        public int SoLuong { get; set; }

        public decimal Gia { get; set; }

        [MaxLength(250)]
        public string? GhiChu { get; set; }
    }
}
