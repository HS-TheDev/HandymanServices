namespace HandymanServices.Application.Interfaces;

public class ImageData
{
    public string? Base64Image { get; set; }
    public string? ContentType { get; set; }
}

public interface IImageService
{
    ImageData GetProfileImageBase64(string? imagePath);
    string? GetBase64File(string? relativePath);
}
