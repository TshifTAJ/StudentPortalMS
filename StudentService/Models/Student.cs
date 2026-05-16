using System.ComponentModel.DataAnnotations;

namespace StudentService.Models;

public class Student
{
    public int      Id          { get; set; }
    public string   StudentNo   { get; set; } = string.Empty;
    public string   FirstName   { get; set; } = string.Empty;
    public string   LastName    { get; set; } = string.Empty;
    public string   Email       { get; set; } = string.Empty;
    public string   Programme   { get; set; } = string.Empty;
    public int      YearOfStudy { get; set; }
    public double   Gpa         { get; set; }
    public DateTime EnrolledAt  { get; set; } = DateTime.UtcNow;
    public List<Module> Modules { get; set; } = new();
}

public class Module
{
    public int      Id        { get; set; }
    public string   Code      { get; set; } = string.Empty;
    public string   Name      { get; set; } = string.Empty;
    public int      Credits   { get; set; }
    public string   Lecturer  { get; set; } = string.Empty;
    public int      StudentId { get; set; }
    public Student? Student   { get; set; }
}

public class CreateStudentRequest
{
    [Required, StringLength(20, MinimumLength = 3)]
    public string StudentNo { get; set; } = string.Empty;

    [Required, StringLength(50, MinimumLength = 1)]
    public string FirstName { get; set; } = string.Empty;

    [Required, StringLength(50, MinimumLength = 1)]
    public string LastName { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, StringLength(100)]
    public string Programme { get; set; } = string.Empty;

    [Range(1, 6)]
    public int YearOfStudy { get; set; }

    [Range(0.0, 4.0)]
    public double Gpa { get; set; }
}

public class UpdateStudentRequest
{
    [StringLength(50, MinimumLength = 1)]
    public string? FirstName { get; set; }

    [StringLength(50, MinimumLength = 1)]
    public string? LastName { get; set; }

    [EmailAddress]
    public string? Email { get; set; }

    [StringLength(100)]
    public string? Programme { get; set; }

    [Range(1, 6)]
    public int? YearOfStudy { get; set; }

    [Range(0.0, 4.0)]
    public double? Gpa { get; set; }
}
