<script setup lang="ts">
  import { computed } from "vue";
  import type { QueryAnalysis, AIAnalysisResult } from "@/types";
  import { Icon } from "@iconify/vue";
  import "../entrypoints/popup/style.css";

  interface Props {
    isOpen: boolean;
    analysis: QueryAnalysis | null;
    aiAnalysis?: AIAnalysisResult | null;
  }

  interface Emits {
    (e: "confirm"): void;
    (e: "cancel"): void;
  }

  const props = withDefaults(defineProps<Props>(), {
    aiAnalysis: () => {
      return {
        loading: true,
      };
    },
  });

  const emit = defineEmits<Emits>();

  const riskClass = computed(() => {
    const level = props.analysis?.riskLevel.toLowerCase();
    return `risk-${level}`;
  });

  const handleConfirm = () => {
    emit("confirm");
  };

  const handleCancel = () => {
    emit("cancel");
  };
</script>
<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[10000]"
        @click.self="handleCancel"
      >
        <div
          class="bg-white/95 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.4)] border border-gray-300 w-full max-w-[740px] max-h-[90vh] overflow-hidden animate-slide-up"
        >
          <!-- Header -->
          <div
            class="flex justify-between items-center border-b border-gray-200 px-5 py-4 bg-gradient-to-r from-red-700 to-amber-600 text-white"
          >
            <div class="flex items-center gap-2">
              <Icon icon="mdi:alert-octagram-outline" class="w-6 h-6" />
              <h2 class="text-xl font-bold tracking-wide">
                Dangerous Query Detected
              </h2>
            </div>
            <span
              class="px-3 py-1.5 rounded-md text-xs font-semibold uppercase bg-white/20"
              :class="riskClass"
            >
              {{ analysis?.riskLevel }}
            </span>
          </div>

          <!-- Body -->
          <div
            class="p-5 space-y-6 overflow-y-auto custom-scrollbar max-h-[70vh]"
          >
            <!-- Query Info -->
            <div>
              <h3
                class="flex items-center gap-2 text-lg font-bold text-gray-800 mb-2"
              >
                <Icon icon="mdi:database" class="w-5 h-5 text-emerald-600" />
                Query Information
              </h3>
              <div class="grid grid-cols-2 gap-y-3 gap-x-6 text-gray-700">
                <div class="flex items-center gap-2">
                  <Icon
                    icon="mdi:information-outline"
                    class="w-4 h-4 text-emerald-600"
                  />
                  <span class="font-semibold text-gray-500">Type:</span>
                  <span>{{ analysis?.type }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <Icon
                    icon="mdi:table-large"
                    class="w-4 h-4 text-emerald-600"
                  />
                  <span class="font-semibold text-gray-500">Tables:</span>
                  <span>{{
                    analysis?.affectedTables.join(", ") || "None"
                  }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <Icon
                    icon="mdi:filter-outline"
                    class="w-4 h-4 text-emerald-600"
                  />
                  <span class="font-semibold text-gray-500">WHERE Clause:</span>
                  <span>{{
                    analysis?.hasWhereClause ? "✅ Yes" : "❌ No"
                  }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <Icon
                    icon="mdi:link-variant"
                    class="w-4 h-4 text-emerald-600"
                  />
                  <span class="font-semibold text-gray-500">JOINs:</span>
                  <span>{{ analysis?.hasJoins ? "✅ Yes" : "❌ No" }}</span>
                </div>
              </div>
            </div>

            <!-- Warnings -->
            <div v-if="analysis?.warnings.length">
              <h3
                class="flex items-center gap-2 text-lg font-bold text-red-700 mb-2"
              >
                <Icon icon="mdi:alert-circle-outline" class="w-5 h-5" />
                Warnings
              </h3>
              <ul class="list-disc pl-6 space-y-1 text-red-600 font-medium">
                <li v-for="(warning, idx) in analysis.warnings" :key="idx">
                  {{ warning }}
                </li>
              </ul>
            </div>

            <!-- Impact -->
            <div>
              <h3
                class="flex items-center gap-2 text-lg font-bold text-amber-700 mb-2"
              >
                <Icon icon="mdi:chart-bar" class="w-5 h-5" />
                Estimated Impact
              </h3>
              <p
                class="bg-amber-50 border-l-4 border-amber-500 rounded-md px-4 py-3 text-gray-800"
              >
                {{ analysis?.estimatedImpact }}
              </p>
            </div>

            <!-- AI Analysis -->
            <div
              class="border-2 border-emerald-200 rounded-lg p-4 bg-emerald-50/70"
            >
              <h3
                class="flex items-center gap-2 text-lg font-bold text-emerald-800 mb-3"
              >
                <Icon
                  icon="mdi:robot-outline"
                  class="w-5 h-5 text-emerald-700"
                />
                AI Analysis
              </h3>

              <!-- Loading -->
              <div v-if="!aiAnalysis" class="flex items-center gap-3 py-3 px-4">
                <Icon
                  icon="svg-spinners:6-dots-scale-middle"
                  class="w-5 h-5 text-emerald-600"
                />
                <p class="text-emerald-800 font-medium">
                  Analyzing query with AI...
                </p>
              </div>

              <!-- Error -->
              <div
                v-else-if="aiAnalysis.error"
                class="p-3 bg-red-100 border-l-4 border-red-600 rounded text-red-800 font-semibold"
              >
                ⚠️ {{ aiAnalysis.error }}
              </div>

              <!-- Content -->
              <div
                v-else
                class="space-y-4 overflow-y-auto custom-scrollbar pr-2"
              >
                <template v-if="aiAnalysis.explanation">
                  <div>
                    <h4
                      class="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"
                    >
                      <Icon
                        icon="mdi:lightbulb-on-outline"
                        class="w-4 h-4 text-emerald-600"
                      />
                      Explanation
                    </h4>
                    <p class="text-gray-700 leading-relaxed">
                      {{ aiAnalysis.explanation }}
                    </p>
                  </div>
                </template>

                <template v-if="aiAnalysis.pros.length">
                  <div>
                    <h4
                      class="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"
                    >
                      <Icon
                        icon="mdi:thumb-up-outline"
                        class="w-4 h-4 text-emerald-600"
                      />
                      Pros
                    </h4>
                    <ul class="list-disc pl-5 text-gray-700 space-y-1">
                      <li v-for="(pro, idx) in aiAnalysis.pros" :key="idx">
                        {{ pro }}
                      </li>
                    </ul>
                  </div>
                </template>

                <template v-if="aiAnalysis.cons.length">
                  <div>
                    <h4
                      class="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"
                    >
                      <Icon
                        icon="mdi:thumb-down-outline"
                        class="w-4 h-4 text-red-500"
                      />
                      Cons
                    </h4>
                    <ul class="list-disc pl-5 text-gray-700 space-y-1">
                      <li v-for="(con, idx) in aiAnalysis.cons" :key="idx">
                        {{ con }}
                      </li>
                    </ul>
                  </div>
                </template>

                <template v-if="aiAnalysis.suggestions.length">
                  <div>
                    <h4
                      class="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"
                    >
                      <Icon
                        icon="mdi:lightbulb-on-outline"
                        class="w-4 h-4 text-emerald-600"
                      />
                      Suggestions
                    </h4>
                    <ul class="list-disc pl-5 text-gray-700 space-y-1">
                      <li
                        v-for="(suggestion, idx) in aiAnalysis.suggestions"
                        :key="idx"
                      >
                        {{ suggestion }}
                      </li>
                    </ul>
                  </div>
                </template>
              </div>
            </div>

            <!-- Query Preview -->
            <div>
              <h3
                class="flex items-center gap-2 text-lg font-bold text-gray-800 mb-2"
              >
                <Icon icon="mdi:code-tags" class="w-5 h-5 text-emerald-600" />
                SQL Query
              </h3>
              <pre
                class="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm font-mono leading-snug"
              ><code>{{ analysis?.originalQuery }}</code></pre>
            </div>
          </div>

          <!-- Footer -->
          <div
            class="border-t border-gray-200 flex justify-end gap-3 px-5 py-4 bg-gray-50"
          >
            <button
              class="px-4 py-2 rounded-md font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 active:scale-95 transition"
              @click="handleCancel"
            >
              ❌ Cancel
            </button>
            <button
              class="px-4 py-2 rounded-md font-semibold bg-red-600 text-white hover:bg-red-700 active:scale-95 transition"
              @click="handleConfirm"
            >
              ✅ Execute Anyway
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
  @keyframes slide-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .animate-slide-up {
    animation: slide-up 0.3s ease-out;
  }

  /* Custom green scrollbar */
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #e8f5e9;
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #22c55e; /* Tailwind green-500 */
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #16a34a; /* Tailwind green-600 */
  }
</style>
