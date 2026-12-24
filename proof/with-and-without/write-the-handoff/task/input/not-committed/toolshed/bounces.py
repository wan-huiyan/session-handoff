"""Half written: read bounce notices so a dead address is not marked as reminded. Not called from anywhere yet."""


def bounced_address(raw_message):
    for line in raw_message.splitlines():
        if line.lower().startswith("final-recipient:"):
            return line.split(";", 1)[-1].strip()
    return None

# TODO: where do the notices arrive? Then clear last_reminded_at and flag the member for the desk.
