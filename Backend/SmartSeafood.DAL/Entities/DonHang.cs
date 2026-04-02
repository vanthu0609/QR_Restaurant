using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SmartSeafood.DAL.Entities
{
    public class DonHang
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int BanId { get; set; }

        [ForeignKey(nameof(BanId))]
        [JsonIgnore]
        public Ban? Ban { get; set; }

        public decimal TongTien { get; set; }

        [Required]
        [MaxLength(30)]
        public string TrangThai { get; set; } = "Chờ xác nhận";

        public DateTime NgayTao { get; set; } = DateTime.UtcNow;

        public List<DonHangChiTiet>? ChiTiet { get; set; }
    }
}
