import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'Vintage Store Admin',

  projectId: 'j7s2sxwm',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Vintage Store Admin')
          .items([
            S.listItem()
              .title('New Orders')
              .child(
                S.documentList()
                  .title('New Orders')
                  .filter('_type == "order" && status == "new"')
                  .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
              ),
            S.listItem()
              .title('All Orders')
              .child(
                S.documentTypeList('order')
                  .title('All Orders')
                  .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
              ),
            S.divider(),
            S.listItem()
              .title('Products')
              .child(
                S.list()
                  .title('Products')
                  .items([
                    S.listItem()
                      .title('Live on Website')
                      .child(
                        S.documentList()
                          .title('Live on Website')
                          .schemaType('product')
                          .filter('_type == "product" && (!defined(isHidden) || isHidden != true) && stock > 0 && (!defined(isReserved) || isReserved != true)')
                          .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
                      ),
                    S.listItem()
                      .title('Sold')
                      .child(
                        S.documentList()
                          .title('Sold Products')
                          .schemaType('product')
                          .filter('_type == "product" && (!defined(isHidden) || isHidden != true) && (stock == 0 || isReserved == true)')
                          .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
                      ),
                    S.listItem()
                      .title('Hidden Products')
                      .child(
                        S.documentList()
                          .title('Hidden Products')
                          .schemaType('product')
                          .filter('_type == "product" && isHidden == true')
                          .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
                      ),
                    S.divider(),
                    S.listItem()
                      .title('All Products')
                      .child(
                        S.documentTypeList('product')
                          .title('All Products')
                          .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
                      ),
                  ]),
              ),
            S.listItem()
              .title('Customers')
              .child(
                S.documentTypeList('customer')
                  .title('Customers')
                  .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
              ),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})
