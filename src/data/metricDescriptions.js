export const metricDescriptions = {
  meanJaccard:
    "Measures overlap between SHAP and LIME top indicators. Higher values mean stronger agreement.",
  shapFidelity:
    "Shows how strongly top SHAP features preserve the model decision.",
  limeFidelity:
    "Shows how strongly top LIME features preserve the model decision.",
  shapStability:
    "Indicates whether SHAP explanations remain similar under small perturbations.",
  limeStability:
    "Indicates whether LIME explanations remain similar under small perturbations.",
  explainedCases:
    "Number of suspicious or attack windows used to compute the current XAI quality summary.",
  forensicTrust:
    "Higher values generally indicate stronger explanation trust for analysis and forensic reporting.",
};
