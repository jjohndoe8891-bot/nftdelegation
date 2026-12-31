import pathlib
import subprocess
import sys

guide = pathlib.Path("Documentation/Deployments.md")
original = guide.read_bytes()
text = original.decode()


def check(name):
    done = subprocess.run([sys.executable, "tools/check_deployments.py"], capture_output=True, text=True)
    print(f"{name}: exit {done.returncode}: {(done.stdout + done.stderr).strip()}")


def swapped(a, b):
    return text.replace(a, "@").replace(b, a).replace("@", b)


try:
    check("unchanged")
    for name, a, b in [
        ("addresses swapped", "0x2202cb9c00487e7e8ef21e6d8e914b32e709f43d",
         "0x8f86c644f845a077999939c69bc787662377d915"),
        ("deployers swapped", "0x707e25f10e3ccac99cf8261495eedac74bc6ee8f",
         "0xacf42b85ecb77d9332584119fd78a3de9953c2a0"),
    ]:
        assert a in text and b in text
        guide.write_bytes(swapped(a, b).encode())
        check(name)
finally:
    guide.write_bytes(original)
