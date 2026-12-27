# The commands of "Start on the desktop", in the order it gives them. desktop/check.sh does the same in a
# folder of its own; the gate holds these to be the commands of desktop/kit/README.md.

# sample: clone
git clone https://github.com/letstri/marrowkit.git
# end

# sample: blood
sh marrowkit/desktop/install.sh
# end

# sample: run
blood pkg lock
blood run
# end

# sample: kit
cp -R ../marrowkit/desktop/kit ../marrowkit/desktop/fonts .
sed -i '' '1s/^namespace .*/namespace myapp/' kit/*.blood
# end
