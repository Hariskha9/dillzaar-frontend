import { Routes } from '@angular/router';
import { Body } from './layout/body/body';
import { Home } from './Pages/home/home';
import { Login } from './Pages/auth/login/login';
import { PanelBody } from './Panel/layout/panel-body/panel-body';
import { Dashbored } from './Panel/pages/dashbored/dashbored';
import { Products } from './Panel/pages/products/products';
import { Categories } from './Panel/pages/categories/categories';
import { Order } from './Panel/pages/order/order';
import { Users } from './Panel/pages/users/users';
import { CategoryCreate } from './Panel/pages/categories/components/category-create/category-create';
import { ProductCreate } from './Panel/pages/products/component/product-create/product-create';
import { ProductEdit } from './Panel/pages/products/component/product-edit/product-edit';
import { authGuard } from './core/guards/auth/auth-guard';
import { roleGuard } from './core/guards/role/role-guard';
import { guestGuard } from './core/guards/guest/guest-guard';
import { CategoryEdit } from './Panel/pages/categories/components/category-edit/category-edit';
import { ProductDetail } from './Pages/product-detail/product-detail';
import { Cart } from './Pages/cart/cart';
import { AllProduct } from './Pages/all-product/all-product';
import { Checkout } from './Pages/checkout/checkout';
import { OrderDetail } from './Panel/pages/order/component/order-detail/order-detail';
import { AboutUs } from './Pages/about-us/about-us';
import { ContactUs } from './Pages/contact-us/contact-us';
import { ThankYouPage } from './Pages/thank-you-page/thank-you-page';

export const routes: Routes = [
     {
    path: '',
    component: Body,
    children: [
      { path: '', component: Home },
        {
    path: 'about-us',
    component: AboutUs,
  },
  

  {
    path: 'contact-us',
    component: ContactUs,
  },
      {
    path: 'products',
   component: AllProduct
  },
       { path: 'product/:slug', component: ProductDetail },

         {
    path: 'products/:slug',
    loadComponent: () =>
      import('./Pages/product-categories/product-categories')
        .then(m => m.ProductCategories),
  },
       {
  path: 'cart',
  component: Cart
},
{
  path: 'checkout',
  component: Checkout
},
{ path: 'thank-you', component: ThankYouPage },
      {path:'login', component: Login,  canActivate: [guestGuard],}
    ]
  },
  {
    path: 'panel',
    component: PanelBody,
    canActivate: [authGuard],
    children: [
      { path: '', component: Dashbored, 
                canActivate: [roleGuard],
                data: {
          roles: [
            'super_admin',
            'admin',
            'employee',
            'client'
          ]
        }

      },

      {path:'products', component:Products},
      { path: 'products/:id/edit', component: ProductEdit },
      { path: 'products/create', component: ProductCreate },
      {path:'categories', component:Categories},
      { path: 'categories/create', component: CategoryCreate },
      {
  path: 'categories/edit/:id',
  component: CategoryEdit
 },
      {path:'orders', component:Order},
      {
  path: 'orders/:id',
 component:OrderDetail
},
      {path:'users', component:Users},

    ]
  }
];
