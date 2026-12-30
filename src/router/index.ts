import { createRouter, createWebHashHistory } from "vue-router";
import DashboardView from "@/views/DashboardView.vue";
import CommandsView from "@/views/CommandsView.vue";
import ItemsView from "@/views/ItemsView.vue";
import CreaturesView from "@/views/CreaturesView.vue";
import CombosView from "@/views/CombosView.vue";
import GlossaryView from "@/views/GlossaryView.vue";
import FavoritesView from "@/views/FavoritesView.vue";

// hash 路由：构建成单文件后直接双击（file://）也能正常切换页面
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", name: "dashboard", component: DashboardView, meta: { title: "终端概览", en: "TERMINAL" } },
    { path: "/commands", name: "commands", component: CommandsView, meta: { title: "指令库", en: "COMMANDS" } },
    { path: "/items", name: "items", component: ItemsView, meta: { title: "物品库", en: "ITEMS" } },
    { path: "/creatures", name: "creatures", component: CreaturesView, meta: { title: "生物库", en: "CREATURES" } },
    { path: "/combos", name: "combos", component: CombosView, meta: { title: "连招库", en: "COMBOS" } },
    { path: "/glossary", name: "glossary", component: GlossaryView, meta: { title: "参数词典", en: "LEXICON" } },
    { path: "/favorites", name: "favorites", component: FavoritesView, meta: { title: "我的收藏", en: "FAVORITES" } },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  const title = (to.meta.title as string) || "终端";
  document.title = `${title} · ARK 指令终端`;
});

export default router;
