using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudentService.Data;
using StudentService.Models;

namespace StudentService.Controllers;

[ApiController]
[Route("api/students")]
[Authorize]
public class StudentsController : ControllerBase
{
    private readonly StudentDbContext            _db;
    private readonly ILogger<StudentsController> _log;

    public StudentsController(StudentDbContext db, ILogger<StudentsController> log)
    {
        _db  = db;
        _log = log;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        if (User.IsInRole("Admin"))
        {
            var all = await _db.Students.Include(s => s.Modules).AsNoTracking().ToListAsync();
            return Ok(all);
        }

        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        var mine  = await _db.Students.Include(s => s.Modules).AsNoTracking()
                                      .Where(s => s.Email == email).ToListAsync();
        return Ok(mine);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var student = await _db.Students.Include(s => s.Modules).AsNoTracking()
                                        .FirstOrDefaultAsync(s => s.Id == id);
        if (student is null) return NotFound();

        if (!User.IsInRole("Admin"))
        {
            var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
            if (student.Email != email) return Forbid();
        }

        return Ok(student);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateStudentRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (await _db.Students.AnyAsync(s => s.StudentNo == req.StudentNo))
            return Conflict(new { message = "Student number already exists." });

        if (await _db.Students.AnyAsync(s => s.Email == req.Email))
            return Conflict(new { message = "Email already registered." });

        var student = new Student
        {
            StudentNo   = req.StudentNo.Trim(),
            FirstName   = req.FirstName.Trim(),
            LastName    = req.LastName.Trim(),
            Email       = req.Email.Trim().ToLower(),
            Programme   = req.Programme.Trim(),
            YearOfStudy = req.YearOfStudy,
            Gpa         = req.Gpa
        };

        _db.Students.Add(student);
        await _db.SaveChangesAsync();
        _log.LogInformation("Student created: {StudentNo} by {User}", student.StudentNo, User.Identity?.Name);
        return CreatedAtAction(nameof(GetById), new { id = student.Id }, student);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateStudentRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var student = await _db.Students.FindAsync(id);
        if (student is null) return NotFound();

        if (req.FirstName   is not null) student.FirstName   = req.FirstName.Trim();
        if (req.LastName    is not null) student.LastName    = req.LastName.Trim();
        if (req.Email       is not null) student.Email       = req.Email.Trim().ToLower();
        if (req.Programme   is not null) student.Programme   = req.Programme.Trim();
        if (req.YearOfStudy is not null) student.YearOfStudy = req.YearOfStudy.Value;
        if (req.Gpa         is not null) student.Gpa         = req.Gpa.Value;

        await _db.SaveChangesAsync();
        _log.LogInformation("Student {Id} updated by {User}", id, User.Identity?.Name);
        return Ok(student);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var student = await _db.Students.FindAsync(id);
        if (student is null) return NotFound();

        _db.Students.Remove(student);
        await _db.SaveChangesAsync();
        _log.LogInformation("Student {Id} deleted by {User}", id, User.Identity?.Name);
        return NoContent();
    }

    [AllowAnonymous]
    [HttpGet("health")]
    public IActionResult Health() => Ok(new { status = "healthy", service = "StudentService" });
}
