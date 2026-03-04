using HandymanServices.Application.Interfaces;
using Microsoft.AspNetCore.Hosting;

namespace HandymanServices.Infrastructure.Services;

public class ImageService : IImageService
{
    private readonly IWebHostEnvironment _env;

    public ImageService(IWebHostEnvironment env)
    {
        _env = env;
    }

    public ImageData GetProfileImageBase64(string? imagePath)
    {
        if (string.IsNullOrEmpty(imagePath))
            return new ImageData { Base64Image = null, ContentType = null };

        var filePath = Path.Combine(_env.ContentRootPath, imagePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));

        if (!File.Exists(filePath))
            return new ImageData { Base64Image = null, ContentType = null };

        try
        {
            var fileBytes = File.ReadAllBytes(filePath);
            var base64Image = Convert.ToBase64String(fileBytes);
            var contentType = GetContentType(filePath);

            return new ImageData
            {
                Base64Image = base64Image,
                ContentType = contentType
            };
        }
        catch
        {
            return new ImageData { Base64Image = null, ContentType = null };
        }
    }

    public string? GetBase64File(string? relativePath)
    {
        if (string.IsNullOrEmpty(relativePath))
            return null;

        try
        {
            var fullPath = Path.Combine(_env.ContentRootPath, relativePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));

            if (!File.Exists(fullPath))
                return null;

            var fileBytes = File.ReadAllBytes(fullPath);
            return Convert.ToBase64String(fileBytes);
        }
        catch
        {
            return null;
        }
    }

    private static string GetContentType(string filePath)
    {
        var extension = Path.GetExtension(filePath).ToLowerInvariant();
        return extension switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png"            => "image/png",
            ".gif"            => "image/gif",
            ".webp"           => "image/webp",
            ".pdf"            => "application/pdf",
            ".docx"           => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            _                 => "image/jpeg"
        };
    }
}
