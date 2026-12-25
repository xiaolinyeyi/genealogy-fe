import { createRouter, createWebHashHistory } from 'vue-router'
import GenealogyHome from './components/GenealogyHome.vue'
import GenealogyTree from './components/GenealogyTree.vue'
import GenealogyTable from './components/GenealogyTable.vue'
import GenealogySacrifice from './components/GenealogySacrifice.vue'
import GenealogyAbout from './components/GenealogyAbout.vue'
import GenealogyDownload from './components/GenealogyDownload.vue'

//路由数组
const routes = [
    {
        path: "/",
        redirect: "/home"
    },
    {
        path: "/home",
        name: "home",
        component: GenealogyHome,
    },
    {
        path: "/tree",
        name: "tree",
        component: GenealogyTree
    },
    {
        path: "/table",
        name: "table",
        component: GenealogyTable
    },
    {
        path: "/sacrifice",
        name: "sacrifice",
        component: GenealogySacrifice
    },
    {
        path: "/about",
        name: "about",
        component: GenealogyAbout
    },
    {
        path: "/download",
        name: "download",
        component: GenealogyDownload
    }
]
//路由对象
const router = createRouter({
    history: createWebHashHistory(),
    routes //上面的路由数组
})

//导出路由对象，在main.js中引用
export default router
