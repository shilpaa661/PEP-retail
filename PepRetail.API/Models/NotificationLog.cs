using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace PepRetail.API.Models;

public class NotificationLog
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("type")]
    public string Type { get; set; } = string.Empty;

    [BsonElement("recipient")]
    public string Recipient { get; set; } = string.Empty;

    [BsonElement("title")]
    public string Title { get; set; } = string.Empty;

    [BsonElement("message")]
    public string Message { get; set; } = string.Empty;

    [BsonElement("platform")]
    public string Platform { get; set; } = "whatsapp";

    [BsonElement("status")]
    public string Status { get; set; } = "pending";

    [BsonElement("trackingId")]
    public string? TrackingId { get; set; }

    [BsonElement("metadata")]
    public NotificationMetadata? Metadata { get; set; }

    [BsonElement("error")]
    public string? Error { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class NotificationMetadata
{
    [BsonElement("azureTracking")]
    public bool AzureTracking { get; set; }

    [BsonElement("hubName")]
    public string? HubName { get; set; }

    [BsonElement("productCount")]
    public int? ProductCount { get; set; }

    [BsonElement("orderId")]
    public string? OrderId { get; set; }
}
