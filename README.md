# Best Before

A JavaScript project is made with packages from other people, and some of them go off. Best Before opens a project like a fridge and shows each package as food: fresh, past its date, discontinued or covered in mould. [Try it here](https://ucagriyildirim.github.io/best-before/)

![A fridge with mouldy food. Clicking a bottle shows the known issues of the package, then the fridge of another project opens](docs/demo.gif)

## Open a fridge

- Type a public GitHub project as `owner/name`, for example `OWASP/NodeGoat`, which is insecure on purpose.
- Or choose a `package.json` from your computer. Choose the lock file together with it for exact versions.

You can link straight to a fridge: `https://ucagriyildirim.github.io/best-before/?repo=OWASP/NodeGoat`

## On the shelves

| Shelf | It means |
| --- | --- |
| Gone off | This version has known vulnerabilities |
| Discontinued | The latest version is marked as deprecated on npm |
| Past its date | A newer major version is out (a newer minor one for packages still at 0.x) |
| Fresh | No known problems |
| No label | The package is not on npm, or the lookup failed |

Click an item for its versions, the known issues and the command that moves it to a fixed version. The shopping list collects those commands.

## Where the answers come from

The page asks [OSV](https://osv.dev) for known vulnerabilities and the npm registry for versions, straight from your browser. There is no server in between and no account. If you open a file from your computer, the file stays there, but the names and versions of its packages are sent to those two services.

Versions are read from `package-lock.json` or `yarn.lock` if there is one. Without a lock file, the page looks at the versions a fresh install would get today.

## What it does not do

- It checks the packages a project uses directly, not the packages those packages use. `npm audit` does check them.
- It reads the `package.json` in the main folder only, up to 150 packages.
- It does not look at your code. A fresh fridge is not proof that a project is safe.

## Run it yourself

It is plain HTML, CSS and JavaScript, with nothing to install or build. Download the folder and open `index.html`. The food was modelled and rendered in Blender with [`blender/food.py`](blender/food.py).

## License

MIT. The font is under the [SIL Open Font License](fonts/OFL.txt).

Made by Cagri Yildirim.
