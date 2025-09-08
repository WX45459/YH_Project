import { createRouter, createWebHistory } from 'vue-router'
import ProjectOverview from '../views/ProjectOverview.vue'
import DesignProject from '../views/DesignProject.vue'
import Query from '../views/Query.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'project-overview',
      component: ProjectOverview,
    },
    {
      path: '/design',
      name: 'design-project',
      component: DesignProject,
    },
    {
      path: '/query',
      name: 'query',
      component: Query,
    },
  ],
})

export default router
