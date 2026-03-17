<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

    <!-- Datos del caso -->
    <div class="space-y-4">
      <h3 class="text-t-primary font-semibold text-sm">Datos del caso</h3>

      <div class="space-y-3">
        <InfoRow label="Número de expediente" :value="expediente.numero" mono />
        <InfoRow label="Tipo de juicio"        :value="expediente.tipo" />
        <InfoRow label="Juzgado"               :value="expediente.juzgado" />
        <InfoRow label="Estado actual"         :value="expediente.estado" :color="expediente.estadoColor" />
        <InfoRow label="Etapa procesal"        :value="expediente.etapa" />
        <InfoRow label="Fecha de apertura"     :value="expediente.apertura" />
      </div>
    </div>

    <!-- Partes involucradas -->
    <div class="space-y-4">
      <h3 class="text-t-primary font-semibold text-sm">Partes involucradas</h3>

      <div class="space-y-3">
        <div class="p-3 rounded-lg bg-elevated">
          <p class="text-t-muted text-xs mb-1">Cliente (demandante)</p>
          <p class="text-t-primary text-sm font-medium">{{ expediente.cliente }}</p>
        </div>
        <div class="p-3 rounded-lg bg-elevated">
          <p class="text-t-muted text-xs mb-1">Contraparte — {{ expediente.contraparteTipo }}</p>
          <p class="text-t-primary text-sm font-medium">{{ expediente.contraparte }}</p>
        </div>
      </div>

      <h3 class="text-t-primary font-semibold text-sm pt-2">Equipo legal</h3>
      <div class="space-y-2">
        <div class="flex items-center gap-3 p-3 rounded-lg bg-elevated">
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style="background-color: var(--accent)">
            R
          </div>
          <div>
            <p class="text-t-primary text-sm font-medium">Lic. Rodríguez</p>
            <p class="text-t-muted text-xs">Abogado titular</p>
          </div>
        </div>
        <div
          v-for="col in ['Lic. González', 'Lic. Méndez']"
          :key="col"
          class="flex items-center gap-3 p-3 rounded-lg bg-elevated"
        >
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style="background-color: var(--accent); opacity: 0.7">
            {{ col[5] }}
          </div>
          <div>
            <p class="text-t-primary text-sm font-medium">{{ col }}</p>
            <p class="text-t-muted text-xs">Colaborador</p>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import InfoRow from '../InfoRow.vue'
defineProps({ expediente: Object })
</script>
