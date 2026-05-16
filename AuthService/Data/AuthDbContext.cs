using AuthService.Models;
using Microsoft.EntityFrameworkCore;

namespace AuthService.Data;

public class AuthDbContext : DbContext
{
    public AuthDbContext(DbContextOptions<AuthDbContext> options) : base(options) { }
    public DbSet<AppUser> Users => Set<AppUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>().HasIndex(u => u.Username).IsUnique();
        modelBuilder.Entity<AppUser>().HasIndex(u => u.Email).IsUnique();
    }
}

public static class DbSeeder
{
    public static void Seed(AuthDbContext db)
    {
        db.Database.EnsureCreated();

        if (db.Users.Any()) return;

        db.Users.AddRange(
            new AppUser
            {
                Username     = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role         = "Admin",
                Email        = "admin@university.ac.za"
            },
            new AppUser
            {
                Username     = "john.doe",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Student@123"),
                Role         = "Student",
                Email        = "john.doe@student.ac.za"
            }
        );
        db.SaveChanges();
    }
}
