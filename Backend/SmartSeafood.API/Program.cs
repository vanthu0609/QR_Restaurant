using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using SmartSeafood.BAL.Services;
using SmartSeafood.DAL;
using SmartSeafood.DAL.Entities;
using System.Linq;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// THÊM ĐOẠN NÀY ĐỂ KẾT NỐI VỚI MYSQL (XAMPP)
// ==========================================
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));
builder.Services.AddScoped<MenuService>();
// ==========================================


// Add services to the container.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "SmartSeafood API",
        Version = "v1",
        Description = "Backend API cho hệ thống SmartSeafood",
        Contact = new OpenApiContact
        {
            Name = "SmartSeafood Team",
            Email = "support@smartseafood.local"
        }
    });
});
builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    try
    {
        db.Database.EnsureCreated();
        SeedInitialData(db);
    }
    catch
    {
        db.Database.EnsureDeleted();
        db.Database.EnsureCreated();
        SeedInitialData(db);
    }
}

static void SeedInitialData(ApplicationDbContext db)
{
    if (!db.MonHaiSan.Any())
    {
        db.MonHaiSan.AddRange(
            new MonHaiSan
            {
                TenMon = "Tôm Sốt Me",
                Gia = 220000m,
                MoTa = "Tôm tươi sốt me chua ngọt, kèm rau thơm.",
                HinhAnh = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80",
                ConHang = true
            },
            new MonHaiSan
            {
                TenMon = "Mực Chiên Giòn",
                Gia = 180000m,
                MoTa = "Mực tươi chiên giòn, chấm sốt cay.",
                HinhAnh = "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=80",
                ConHang = true
            },
            new MonHaiSan
            {
                TenMon = "Ghẹ Rang Muối",
                Gia = 250000m,
                MoTa = "Ghẹ tươi rang muối ớt đặc biệt.",
                HinhAnh = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
                ConHang = true
            }
        );
    }

    if (!db.Bans.Any())
    {
        db.Bans.AddRange(
            new Ban
            {
                TenBan = "Bàn số 1",
                MaQR = "TABLE-1-QR",
                TrangThai = "Trống"
            },
            new Ban
            {
                TenBan = "Bàn số 2",
                MaQR = "TABLE-2-QR",
                TrangThai = "Trống"
            },
            new Ban
            {
                TenBan = "Bàn số 3",
                MaQR = "TABLE-3-QR",
                TrangThai = "Trống"
            }
        );
    }

    db.SaveChanges();
}

// Configure the HTTP request pipeline.
app.UseStaticFiles();
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "SmartSeafood API v1");
    options.RoutePrefix = "docs";
    options.DocumentTitle = "SmartSeafood Backend";
    options.DefaultModelsExpandDepth(-1);
    options.DisplayRequestDuration();
});

if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}

app.UseHttpsRedirection();
app.UseCors();
app.MapControllers();

// (Phần WeatherForecast mặc định giữ nguyên để test thử API chạy hay không)
var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");

app.MapGet("/health", async (ApplicationDbContext db) =>
{
    var canConnect = await db.Database.CanConnectAsync();
    return Results.Ok(new
    {
        status = canConnect ? "Healthy" : "Unhealthy",
        databaseConnection = canConnect,
        serverTime = DateTime.UtcNow,
        swagger = "/docs",
        endpoints = new[] { "/weatherforecast", "/health" }
    });
})
.WithName("HealthCheck");

app.MapFallbackToFile("index.html");

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}