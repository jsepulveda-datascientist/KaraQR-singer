<template>
  <q-page class="q-pa-md karaqr-page-bg">
    <div class="row justify-center">
      <div class="col-12 col-md-10 col-lg-8">
        <!-- Título -->
        <PageHeading title="Cupones y Descuentos" />

        <!-- Mensaje para usuarios no autenticados -->
        <q-card v-if="!isAuthenticated" class="text-center q-pa-xl singer-surface">
          <q-icon name="lock" size="4em" color="grey-5" class="q-mb-md" />
          <div class="text-h5 q-mb-md text-grey-8">
            Autenticación Requerida
          </div>
          <div class="text-body1 text-grey-7 q-mb-lg">
            Necesitas iniciar sesión para acceder a cupones y descuentos exclusivos
          </div>
          <q-btn
            color="primary"
            icon="login"
            label="Iniciar Sesión"
            @click="navigateWithTenant('/login')"
            size="lg"
          />
        </q-card>

        <q-card v-else flat class="singer-surface coupons-panel">
          <p class="coupons-intro">Cupones y descuentos exclusivos para los cantantes de karaoke.</p>

          <q-banner rounded class="singer-status">
            <template v-slot:avatar>
              <q-icon name="info" color="primary" />
            </template>
            Aprovecha los cupones a medida que se activen.
          </q-banner>

          <div class="coupon-list">
            <q-card v-for="coupon in coupons" :key="coupon.title" class="singer-surface" flat>
              <q-card-section class="coupon">
                <div class="discount-badge">
                  <span class="discount-value">{{ coupon.value }}</span>
                  <span class="discount-label">{{ coupon.label }}</span>
                </div>
                <div class="coupon-details">
                  <h2>{{ coupon.title }}</h2>
                  <p>{{ coupon.description }}</p>
                  <q-chip class="coupon-state" dense>Próximamente</q-chip>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import PageHeading from '../components/PageHeading.vue'
import { useUser } from '../composables/useUser'
import { useTenant } from '../composables/useTenant'

const { isAuthenticated } = useUser()
const { navigateWithTenant } = useTenant()

const coupons = [
  { value: '30%', label: 'OFF', title: 'Descuento en Cerveza Artesanal Kapsul', description: 'Válido de martes a jueves' },
  { value: '20%', label: 'OFF', title: 'Descuento en Pizzas de la casa', description: 'Válido de martes a jueves' },
  { value: '2x1', label: 'PROMO', title: 'Happy Hour 2x1', description: 'En tragos seleccionados' },
  { value: 'FREE', label: 'PASS', title: 'Pase gratis Show en Vivo', description: 'Para cantantes de karaoke' }
]
</script>

<style scoped>
.coupons-panel {
  display: grid;
  gap: 0.875rem;
  padding: clamp(0.75rem, 3vw, 1.25rem);
}

.coupons-intro,
.coupon-details p {
  margin: 0;
  color: var(--singer-muted);
}

.coupon-list {
  display: grid;
  gap: 0.75rem;
}

.coupon {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 0.75rem;
  padding: 0.75rem;
}

.coupon-details h2 {
  margin: 0 0 0.25rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.35;
}

.coupon-state {
  margin: 0.5rem 0 0;
  color: var(--singer-muted);
  background: var(--singer-surface-muted);
}

.discount-badge {
  display: grid;
  place-items: center;
  min-width: 4.25rem;
  padding: 0.5rem;
  border-radius: var(--singer-control-radius);
  background: var(--singer-surface-muted);
  color: var(--q-primary);
}

.discount-value { font-weight: 700; }
.discount-label { font-size: 0.75rem; }
</style>
