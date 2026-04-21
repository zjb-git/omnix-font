/**
 * @name umi 的路由配置
 * @description 只支持 path,component,routes,redirect,wrappers,name,icon 的配置
 * @param path  path 只支持两种占位符配置，第一种是动态参数 :id 的形式，第二种是 * 通配符，通配符只能出现路由字符串的最后。
 * @param component 配置 location 和 path 匹配后用于渲染的 React 组件路径。可以是绝对路径，也可以是相对路径，如果是相对路径，会从 src/pages 开始找起。
 * @param routes 配置子路由，通常在需要为多个路径增加 layout 组件时使用。
 * @param redirect 配置路由跳转
 * @param wrappers 配置路由组件的包装组件，通过包装组件可以为当前的路由组件组合进更多的功能。 比如，可以用于路由级别的权限校验
 * @param name 配置路由的标题，默认读取国际化文件 menu.ts 中 menu.xxxx 的值，如配置 name 为 login，则读取 menu.ts 中 menu.login 的取值作为标题
 * @param icon 配置路由的图标，取值参考 https://ant.design/components/icon-cn， 注意去除风格后缀和大小写，如想要配置图标为 <StepBackwardOutlined /> 则取值应为 stepBackward 或 StepBackward，如想要配置图标为 <UserOutlined /> 则取值应为 user 或者 User
 * @doc https://umijs.org/docs/guides/routes
 */
export default [
  {
    path: '/user',
    layout: false,
    routes: [
      {
        path: '/user/login',
        name: 'login',
        component: './user/login',
      },
      {
        path: '/user',
        redirect: '/user/login',
      },
      {
        name: 'register-result',
        icon: 'checkCircle',
        path: '/user/register-result',
        component: './user/register-result',
      },
      {
        name: 'register',
        icon: 'userAdd',
        path: '/user/register',
        component: './user/register',
      },
      {
        component: '404',
        path: '/user/*',
      },
    ],
  },
  {
    path: '/order',
    name: 'order',
    icon: 'shoppingCart',
    routes: [
      {
        path: '/order',
        redirect: '/order/list',
      },
      {
        name: 'order-list',
        icon: 'unorderedList',
        path: '/order/list',
        component: './order/list',
      },
      {
        name: 'order-detail',
        icon: 'profile',
        path: '/order/detail',
        component: './order/detail',
        hideInMenu: true,
      },
      {
        name: 'order-refund',
        icon: 'rollback',
        path: '/order/refund',
        component: './order/refund',
      },
    ],
  },
  {
    path: '/marketing',
    name: 'marketing',
    icon: 'gift',
    routes: [
      {
        path: '/marketing',
        redirect: '/marketing/seckill',
      },
      {
        name: 'marketing-seckill',
        icon: 'thunderbolt',
        path: '/marketing/seckill',
        component: './marketing/seckill',
      },
      {
        name: 'marketing-seckill-detail',
        path: '/marketing/seckill/detail',
        component: './marketing/seckill/detail',
        hideInMenu: true,
      },
      {
        name: 'marketing-coupon',
        icon: 'tag',
        path: '/marketing/coupon',
        component: './marketing/coupon',
      },
      {
        name: 'marketing-coupon-detail',
        path: '/marketing/coupon/detail',
        component: './marketing/coupon/detail',
        hideInMenu: true,
      },
      {
        name: 'marketing-promotion',
        icon: 'percentage',
        path: '/marketing/promotion',
        component: './marketing/promotion',
      },
      {
        name: 'marketing-promotion-detail',
        path: '/marketing/promotion/detail',
        component: './marketing/promotion/detail',
        hideInMenu: true,
      },
    ],
  },
  {
    path: '/',
    redirect: '/order/list',
  },
  {
    component: '404',
    path: './*',
  },
];
