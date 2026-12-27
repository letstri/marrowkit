# The commands of "Start from one source". The gate makes an app with examples/new.mjs in an empty folder,
# checks, tests and builds both halves of it.

# sample: new
git clone https://github.com/letstri/marrowkit.git
node marrowkit/examples/new.mjs myapp
# end

# sample: desktop
cd myapp
blood pkg lock
blood run app
# end

# sample: web
cd myapp/web
npm install
npm run dev
# end
