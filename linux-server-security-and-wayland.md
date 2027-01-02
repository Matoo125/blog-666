---
layout: layouts/post.njk
title: "Your Server Is Only as Secure as Your Desktop"
description: "A practical guide to hardening a Linux server, and why the machine you administer it from matters just as much: what X11 lets any program see, what Wayland fixes, and how to recover when something goes wrong."
date: 2027-01-01
tags: ["posts", "linux", "security", "wayland", "guide"]
---

Most Linux hardening guides end at the server: disable password logins, set up a firewall, install updates. That is good advice, and the first half of this post covers it. But suppose you have done all of it, and the only way in is your SSH key. The easiest target is now the laptop that holds the key.

On that laptop, the display system decides whether one program can read what you type into another. Under X11, it can. Under Wayland, by default, it can't.

This post covers both ends of the connection: a short baseline for the server, what Wayland changes on the desktop and where its protection stops, and what to do when something goes wrong anyway. It is written for personal servers and small teams, not for organizations facing targeted attacks.

---

## Part 1: The Server

A new server with a public IP address will see automated login attempts very quickly. Most of them are not aimed at you. They try common passwords and known vulnerabilities against everything that answers, so a few basic measures stop the bulk of them.

<h3 id="lock-down-ssh">Lock Down SSH</h3>

Start with a key, if you don't have one yet:

```bash
ssh-keygen -t ed25519
ssh-copy-id you@server
```

Then put your settings in a drop-in file, `/etc/ssh/sshd_config.d/00-hardening.conf`:

```text
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
AllowGroups ssh-users
X11Forwarding no
```

Three details here are easy to miss:

* **The `00-` prefix matters.** For most options, `sshd` uses the *first* value it finds, not the last. If another file, such as one written by your cloud provider, sorts earlier and enables passwords, yours is ignored.
* **SSH has two ways to ask for a password, so turn off both.** With `PasswordAuthentication`, your SSH client asks for the password and sends it to the server. With `KbdInteractiveAuthentication`, the server sends its own questions, such as a 2FA code, but often simply "Password:". If you disable only the first, people may still be able to log in with a password through the second.
* **`AllowGroups` locks out everyone else, including you.** Create the group and add yourself before you reload.

```bash
sudo groupadd ssh-users
sudo usermod -aG ssh-users "$USER"

sudo sshd -t     # check the syntax
sudo sshd -T | grep -iE 'passwordauth|kbdinteractive|permitroot|allowgroups'

sudo systemctl reload sshd   # the unit is called "ssh" on Debian and Ubuntu
```

`sshd -T` prints the configuration that is actually in effect, which is more reliable than reading the files. Keep your current session open and test the login from a second terminal before you close it.

You may be wondering about `fail2ban`, which blocks addresses after repeated failed logins. Once password logins are off, guessing passwords can't succeed, so it mostly keeps your logs quieter.

<h3 id="expose-less">Expose Less</h3>

List what is listening:

```bash
sudo ss -tulpn
```

For every line bound to `0.0.0.0` or `[::]`, ask whether the whole internet needs to reach it. A database used by an application on the same machine should listen on `127.0.0.1`. Then add a firewall that denies incoming traffic by default:

```bash
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

> **Watch out for Docker:** Ports published with `docker run -p` [bypass ufw](https://docs.docker.com/engine/network/packet-filtering-firewalls/), because Docker diverts the traffic before ufw's rules see it. `-p 5432:5432` can expose your database even when `ufw status` says otherwise. Publish to localhost instead, with `-p 127.0.0.1:5432:5432`, and keep Docker updated: before version 28, machines on the same local network segment [could still reach such ports](https://docs.docker.com/engine/network/port-publishing/).

The firewall can't help with the ports you leave open on purpose. If you run a web application on port 443, it is probably more exposed than SSH, and its own updates and access controls deserve at least as much attention.

<h3 id="hide-ssh-behind-wireguard">Hide SSH Behind WireGuard</h3>

If you are the only one who logs in to the server, SSH doesn't need to be public at all. With [WireGuard](https://www.wireguard.com/), a small VPN built into the Linux kernel, you connect to a tunnel first and reach SSH only through it. WireGuard [doesn't respond](https://www.wireguard.com/protocol/) to clients it doesn't recognize, so a scanner gets no answer.

It is an extra layer, not a replacement for the SSH settings above: its private key is a file on your laptop too. I describe the setup in [Hiding SSH Behind WireGuard](/wireguard-for-ssh/).

<h3 id="patch-automatically">Patch Automatically</h3>

An unpatched service is a risk no SSH setting can fix. On Debian and Ubuntu, `unattended-upgrades` installs security updates for you, and Fedora has `dnf-automatic`. Updated libraries only take effect once the programs using them restart, and a new kernel needs a reboot, so plan for both.

<h3 id="limit-the-damage">Limit the Damage</h3>

Assume that one of your services will eventually be compromised. What can the attacker reach from there? systemd can score how exposed each service is:

```bash
systemd-analyze security
```

For your own services, a few lines go a long way. Run `sudo systemctl edit myapp.service` and add:

```ini
[Service]
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
StateDirectory=myapp
```

The service now sees almost the entire file system as read-only, cannot see home directories, and can write only to its own `/var/lib/myapp` and a private `/tmp`. Add the options one at a time if something breaks.

The principle behind all of this is **isolation**: a program should only have access to what it needs. Now apply the same test to your desktop.

---

## Part 2: The Desktop

### What X11 Lets Every Program Do

X11 dates from the 1980s, and its model is simple: a program that can connect to your display is trusted. In practice, any X11 application you run can read keystrokes meant for other windows, take screenshots of them, and send them fake input.

You don't need an exploit to see it. In an X11 session, install `xinput` and run this in a terminal:

```bash
xinput test-xi2 --root
```

Now switch to another window and type. The key events show up in the first terminal. It doesn't need root, and there is no prompt or warning.

This is also how screenshot tools, global hotkeys, and automation tools like `xdotool` work on X11. A malicious dependency gets the same access, and if you administer servers, what it sees includes your `sudo` password and your key's passphrase.

<h3 id="x11-reaches-across-ssh">X11 Reaches Across SSH</h3>

The same trust model applies to X11 forwarding, which lets you show a remote program's window on your local screen. With `ssh -Y`, the remote program gets [full access to your local display](https://man.openbsd.org/ssh_config#ForwardX11Trusted). If that server is compromised, the attacker can use the connection to watch your keyboard.

`ssh -X` is meant to be the restricted version. But that depends on the `ForwardX11Trusted` option, and some distributions change its default, which makes `-X` behave like `-Y`. Check yours:

```bash
ssh -G yourserver | grep -i forwardx11
```

This is why the server configuration above has `X11Forwarding no`. The server's setting alone doesn't protect you, though, because an attacker who controls the server can change it. What counts is that your client doesn't offer forwarding.

<h3 id="what-wayland-changes">What Wayland Changes</h3>

On Wayland, applications talk to the **compositor** (GNOME's Mutter, KDE's KWin, Sway), and it decides what each of them gets:

* **Keyboard input** goes only to the focused window.
* **Window contents** are not visible to other applications through the core protocol.
* **Screen sharing** on the major desktops goes through a portal, which asks you what to share.

Wayland is also no longer the experimental option. [GNOME 50](https://www.theregister.com/2026/03/19/gnome_50/) removed its X11 session in March 2026, and KDE [is dropping its own](https://blogs.kde.org/2025/11/26/going-all-in-on-a-wayland-future/) with Plasma 6.8. Old X11 applications keep running through a compatibility layer called Xwayland.

To see what you are running:

```bash
echo $XDG_SESSION_TYPE
```

<h3 id="where-the-protection-stops">Where the Protection Stops</h3>

It is tempting to conclude that Wayland makes the desktop safe. It closes one large hole, but several remain:

1. **Your files are still open.** A normal program running as your user can read `~/.ssh`, or add a line to `~/.bashrc` that replaces `sudo` with a fake one that records your password. Wayland has no say in that.
2. **Xwayland applications are not isolated from each other.** They normally share one X server, so the old rules apply between them. If your terminal runs through Xwayland, other X11 programs can read what you type into it.
3. **Compositors differ.** Some, including Sway and Hyprland, support [a protocol](https://wayland.app/protocols/wlr-screencopy-unstable-v1) that lets programs capture the screen directly. That is what makes tools like `grim` work, but an ordinary unsandboxed program can use it too.

So Wayland is necessary for desktop isolation, but not sufficient. The other half is **sandboxing**, for example with Flatpak, which limits the files an application can reach. The two depend on each other: a sandboxed application with access to an X11 display can still log your keys, and a Wayland application without a sandbox can still read your files.

Sandboxes also vary. Many Flatpak applications ask for broad access, so check what yours have:

```bash
flatpak info --show-permissions org.example.App
```

Look for `filesystems=home` or `filesystems=host`, and for `x11` under `sockets`.

<h3 id="developer-tools-run-as-you">Developer Tools Run as You</h3>

If you write software, you run other people's code all day. `npm install` can execute scripts from any package in the dependency tree, and editor extensions are programs too. All of it runs as your user, with access to your files, and Wayland doesn't change that.

One way to contain it is to run a project in a container that sees only the project's directory:

```bash
podman run --rm -it -v "$PWD":/app -w /app node:lts npm install
```

Code inside can't read `~/.ssh`, because that directory isn't there. Don't mount your home directory for convenience, or you lose the benefit. The project itself is still writable, so malicious code could change files that you later run outside the container. For code you really don't trust, use a virtual machine.

---

## Part 3: Protecting Your Access

The next step is to limit what an attacker gains even if your desktop is compromised.

<h3 id="keep-the-key-out-of-reach">Keep the Key Out of Reach</h3>

A key on disk can be copied. A key backed by a hardware token, such as a YubiKey, can't be used without the device:

```bash
ssh-keygen -t ed25519-sk -O verify-required
```

Each signature now requires the token, its PIN, and normally a touch. Register a second token as a backup before you rely on this.

It is not a complete defense. Malware on your laptop could still tamper with a session you have already opened. But it can't steal the key and use it later from somewhere else.

<h3 id="dont-forward-your-agent">Don't Forward Your Agent</h3>

With `ssh -A`, anyone with root on the remote server can use your SSH agent to log in to other machines as you, for as long as you are connected. If you need to pass through one server to reach another, use a jump host:

```bash
ssh -J you@bastion you@internal
```

The bastion only relays encrypted traffic and never gets access to your keys.

<h3 id="passwords-still-matter">Passwords Still Matter</h3>

Turning off password logins for SSH doesn't get rid of passwords. The one for your hosting account may be the most important of all: whoever gets into that account can usually open a console, reset the root password, or delete the server, whatever your SSH settings say. The same goes for the email address that can reset it, and for the accounts that control your domain and your code.

* **Use a password manager**, with a different random password for every account. A leak at one site then doesn't open the others.
* **Use a passphrase for the few you have to type**, such as the password manager itself and disk encryption. [Six words picked at random](https://www.eff.org/dice) are strong and can be memorized. Let dice or a program choose them, because people are bad at being random.
* **Turn on two-factor authentication**, starting with email and hosting. Prefer a passkey or the hardware token you already have for SSH. Both are tied to the real site, so a fake login page can't use them, while a code from an app can be typed into the wrong page.
* **Keep recovery codes offline.** Otherwise losing your laptop can lock you out of the accounts you need to respond.

You don't need to change passwords on a schedule. [NIST's guidelines](https://pages.nist.gov/800-63-4/sp800-63b.html) now tell services not to require it. Change one when you have reason to think it has leaked.

---

## Part 4: When Something Goes Wrong

Everything so far makes a break-in less likely or less damaging. None of it makes one impossible, so prepare for it while things are calm.

<h3 id="keep-backups-the-server-cannot-delete">Keep Backups the Server Can't Delete</h3>

If your server can delete its own backups, so can an attacker with root on it. There are two common ways around this:

* **Pull instead of push.** Another machine connects to the server and copies the data, and the server has no access to the copies.
* **Use append-only storage.** The server can add backups but not remove them. The [REST server for restic](https://github.com/restic/rest-server), for example, has an `--append-only` option.

Then restore one. Until you have done that, you don't know whether your backups work.

<h3 id="notice-a-break-in">Notice a Break-In</h3>

Successful logins are more interesting than failed ones, because failed attempts never stop. To list them for the past week:

```bash
sudo journalctl -u ssh -u sshd --since "7 days ago" | grep Accepted
```

Each line shows the user, the source address, and the fingerprint of the key. Look for anything you don't recognize.

An attacker with root can edit these logs, so send a copy to another machine if you can. And if you find that someone did get root, don't try to clean the system. Reinstall it, restore your data from a backup made before the break-in, and replace every password and key that was stored on it.

<h3 id="plan-for-a-lost-laptop">Plan for a Lost Laptop</h3>

Full-disk encryption keeps a thief from reading your files, but it protects you best when the laptop is switched off. While it is running or suspended, the encryption key is still in memory. Set it up when you install the system, because adding it later is much harder.

If the laptop is lost or compromised, cut off its access from another device:

1. Log in with your backup token, or through your provider's web console.
2. Remove the laptop's key from `~/.ssh/authorized_keys`, for every user and on every server.
3. Remove its [WireGuard peer](/wireguard-for-ssh/), if you use one.
4. End its open sessions. Removing a key only prevents new logins, and rebooting the server is the simplest way to close the existing ones.
5. Change the passwords and tokens that were saved on the laptop, including your browser's.

Step 1 only works if the backup token is already registered and isn't in the same bag.

---

## Checklist

**On the server**

* [Password and keyboard-interactive logins are off](#lock-down-ssh), confirmed with `sshd -T`
* [Only necessary ports are public](#expose-less), including the ones published by Docker
* [SSH is reachable only through WireGuard](#hide-ssh-behind-wireguard), if you are the only one who needs it
* [Security updates install automatically](#patch-automatically)
* [Your own services run with systemd sandboxing](#limit-the-damage)

**On the desktop**

* [The session is Wayland](#what-wayland-changes), and the terminal doesn't run through Xwayland
* [Untrusted applications are sandboxed](#where-the-protection-stops), without access to X11 or your home directory
* [Project dependencies run in a container](#developer-tools-run-as-you), not directly as your user

**In between**

* [SSH keys live on a hardware token](#keep-the-key-out-of-reach)
* [X11 forwarding](#x11-reaches-across-ssh) and [agent forwarding](#dont-forward-your-agent) are off
* [Your hosting and email accounts](#passwords-still-matter) have unique passwords and two-factor authentication

**For the bad day**

* [Backups are out of the server's reach](#keep-backups-the-server-cannot-delete), and you have restored one
* [You know how to check for unfamiliar logins](#notice-a-break-in)
* [A backup token is registered](#plan-for-a-lost-laptop) and stored away from your laptop

If you only do two things today, turn off password logins on your server and check which session type your desktop is running.
