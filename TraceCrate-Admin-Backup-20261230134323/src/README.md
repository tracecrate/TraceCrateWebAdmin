# TraceCrate admin

Use this src folder with the uploaded React project's existing package.json, environment and Vite setup. Sign in using the existing backend account.

- main.jsx registers routes. components/Layout.jsx checks the session and composes the workspace.
- app contains the navigation registry, sidebar and local module finder.
- config/resources.js defines fields and table labels for generic modules. Add another entry there for an existing compatible API resource and register the corresponding API adapter in api/index.js.
- pages owns form state and actions. components contains shared controls. components/records holds table preferences.
- models/columns.js reorders labels locally. Drag headers or use Columns to move, hide and restore fields. Leaving the module resets preferences.
- styles/theme.css defines shared colours and spacing tokens. index.css controls import order.
- api, auth and components/useList.js retain the original network, session and pagination logic.

Run npm run dev from the project root. Test login, module navigation, record search with Enter, pagination, forms and enquiries against a test backend. This admin uses real data.
