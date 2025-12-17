import { createRouter, createWebHistory } from "vue-router";

const routes = [
  // 考试系统路由
  {
    path: "/",
    name: "Home",
    component: () => import("../views/ExamHome.vue"),
    meta: { title: "在线考试系统" },
  },
  {
    path: "/exam/creator",
    name: "ExamCreator",
    component: () => import("../views/ExamCreator.vue"),
    meta: { title: "创建考试" },
  },
  {
    path: "/exam/creator/:id",
    name: "ExamCreatorEdit",
    component: () => import("../views/ExamCreator.vue"),
    meta: { title: "编辑考试" },
  },
  {
    path: "/exam/:id",
    name: "ExamView",
    component: () => import("../views/ExamView.vue"),
    meta: { title: "进行考试" },
  },
  {
    path: "/exam/result/:id",
    name: "ExamResult",
    component: () => import("../views/ExamResult.vue"),
    meta: { title: "考试结果" },
  },
  
  // 保留原问卷系统路由（可选）
  {
    path: "/survey",
    name: "SurveyHome",
    component: () => import("../views/Home.vue"),
    meta: { title: "问卷管理系统" },
  },
  {
    path: "/survey/creator",
    name: "Creator",
    component: () => import("../views/SurveyCreator.vue"),
    meta: { title: "创建问卷" },
  },
  {
    path: "/survey/creator/:id",
    name: "CreatorEdit",
    component: () => import("../views/SurveyCreator.vue"),
    meta: { title: "编辑问卷" },
  },
  {
    path: "/survey/:id",
    name: "Survey",
    component: () => import("../views/SurveyView.vue"),
    meta: { title: "填写问卷" },
  },
  {
    path: "/survey/results/:id",
    name: "Results",
    component: () => import("../views/SurveyResults.vue"),
    meta: { title: "问卷结果" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || "在线考试系统";
  next();
});

export default router;
