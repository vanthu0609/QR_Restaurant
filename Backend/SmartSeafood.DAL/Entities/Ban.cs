using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace SmartSeafood.DAL.Entities
{
    public class Ban
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string TenBan { get; set; }

        [Required]
        [MaxLength(100)]
        public string MaQR { get; set; }

        [Required]
        [MaxLength(30)]
        public string TrangThai { get; set; } = "Trống";

        [JsonIgnore]
        public List<DonHang>? DonHangs { get; set; }
    }
}
