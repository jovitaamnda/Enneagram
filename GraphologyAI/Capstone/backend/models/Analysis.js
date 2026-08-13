const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    analysisType: {
      type: String,
      enum: ["image", "canvas"],
      required: true,
    },
    imageUrl: String,
    canvasData: String, // Base64 encoded canvas image
    graphologyAnalysis: {
      size: {
        val: String,
        meaning: String,
      },
      slant: {
        val: String,
        meaning: String,
      },
      baseline: {
        val: String,
        meaning: String,
      },
      pressure: {
        val: String,
        meaning: String,
      }
    },
    // The predicted personality type from the AI (temporary fallback)
    predictedType: String,
    
    // Confidence score from AI
    confidence: { type: Number, min: 0, max: 100 },
    
    // Enneagram validation payload from user
    enneagramValidation: {
      isCompleted: {
        type: Boolean,
        default: false,
      },
      answers: [
        {
          questionId: Number,
          triad: String,
          value: Number, // 1 to 5
        }
      ],
      // After validation, we store the final result
      finalEnneagramType: String,
      triadDominance: String, 
    },
    
    description: String,
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    errorMessage: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analysis", analysisSchema);
