using MongoDB.Driver;

namespace PepRetail.API.Data;

public class MongoDbService
{
    private readonly IMongoDatabase _database;

    public MongoDbService(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("MongoDB") 
            ?? throw new ArgumentNullException("MongoDB connection string is not configured");
        
        var client = new MongoClient(connectionString);
        _database = client.GetDatabase("pep-retail");
    }

    public IMongoCollection<T> GetCollection<T>(string name)
    {
        return _database.GetCollection<T>(name);
    }
}
