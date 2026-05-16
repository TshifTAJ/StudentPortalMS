using Microsoft.EntityFrameworkCore;
using StudentService.Models;

namespace StudentService.Data;

public class StudentDbContext : DbContext
{
    public StudentDbContext(DbContextOptions<StudentDbContext> options) : base(options) { }
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Module>  Modules  => Set<Module>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Student>().HasIndex(s => s.StudentNo).IsUnique();
        modelBuilder.Entity<Student>().HasIndex(s => s.Email).IsUnique();

        modelBuilder.Entity<Module>()
            .HasOne(m => m.Student)
            .WithMany(s => s.Modules)
            .HasForeignKey(m => m.StudentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public static class StudentDbSeeder
{
    public static void Seed(StudentDbContext db)
    {
        db.Database.EnsureCreated();

        if (db.Students.Any()) return;

        var students = new[]
        {
            new Student { StudentNo = "STU001", FirstName = "John",   LastName = "Doe",     Email = "john.doe@student.ac.za",   Programme = "BSc Computer Science",      YearOfStudy = 2, Gpa = 3.5 },
            new Student { StudentNo = "STU002", FirstName = "Jane",   LastName = "Smith",   Email = "jane.smith@student.ac.za", Programme = "BCom Information Systems",  YearOfStudy = 3, Gpa = 3.8 },
            new Student { StudentNo = "STU003", FirstName = "Carlos", LastName = "Mokoena", Email = "c.mokoena@student.ac.za",  Programme = "BSc Computer Science",      YearOfStudy = 1, Gpa = 3.2 },
            new Student { StudentNo = "STU004", FirstName = "Amara",  LastName = "Dlamini", Email = "a.dlamini@student.ac.za",  Programme = "BEng Software Engineering", YearOfStudy = 4, Gpa = 3.9 },
        };

        db.Students.AddRange(students);
        db.SaveChanges();

        db.Modules.AddRange(
            new Module { Code = "COS301", Name = "Software Engineering", Credits = 16, Lecturer = "Prof. Du Plessis",  StudentId = 1 },
            new Module { Code = "COS332", Name = "Computer Networks",    Credits = 16, Lecturer = "Dr. Van Der Walt", StudentId = 1 },
            new Module { Code = "INF370", Name = "Information Systems",  Credits = 16, Lecturer = "Prof. Jordaan",    StudentId = 2 },
            new Module { Code = "COS110", Name = "Program Design",       Credits = 16, Lecturer = "Dr. Nkosi",        StudentId = 3 }
        );
        db.SaveChanges();
    }
}
