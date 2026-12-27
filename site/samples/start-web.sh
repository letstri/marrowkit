# The commands of "Start on the web". The gate holds them to registry.json and to web/installs.mjs, which runs them.

# sample: tailwind
npx shadcn@latest init --base ui-sdk --preset nova
npx shadcn@latest add <registry>/marrowkit
npx shadcn@latest add <registry>/button
# end

# sample: plain
npx shadcn@latest add <registry>/marrowkit-plain
npx shadcn@latest add <registry>/button
# end

# sample: marrow
npx shadcn@latest add <registry>/marrow
# end
