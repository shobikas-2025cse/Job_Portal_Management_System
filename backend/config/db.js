const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  try {
    await mongoose.connect(uri);
  } catch (error) {
    // Driver messages can contain connection details. Only report known categories.
    if (error.name === "MongoParseError" || error.name === "MongoInvalidArgumentError") {
      throw new Error("Invalid MONGODB_URI. Check the connection string format.");
    }
    if (error.code === 18 || (error.code === 8000 && /auth/i.test(error.message))) {
      throw new Error("MongoDB authentication failed. Check the database user and credentials.");
    }
    const servers = [...(error.reason?.servers?.values() ?? [])];
    const codes = [error.code, ...servers.map(server => server.error?.cause?.code)];
    if (codes.some(code => /^ERR_(SSL|TLS)_/.test(code))) {
      throw new Error("MongoDB TLS handshake failed. Check the Atlas IP access list and network TLS filtering.");
    }
    if (codes.some(code => ["ENOTFOUND", "EAI_AGAIN", "ENODATA"].includes(code)) || error.syscall?.startsWith("query")) {
      throw new Error("MongoDB DNS lookup failed. Check the cluster hostname and DNS resolver.");
    }
    throw new Error("MongoDB connection failed. Check cluster availability, Atlas IP access list, DNS and firewall settings.");
  }
  console.log("MongoDB connected successfully.");
};

module.exports = connectDB;
